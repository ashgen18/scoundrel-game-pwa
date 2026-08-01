import { cardKind, createDungeonDeck, shuffle } from './deck'
import type { Card, EquippedWeapon, GameState } from './types'

export const MAX_HEALTH = 20
export const ROOM_SIZE = 4
export const CARDS_PER_TURN = 3

function dealToRoom(state: GameState): GameState {
  const dungeon = [...state.dungeon]
  const room = [...state.room]

  while (room.length < ROOM_SIZE && dungeon.length > 0) {
    room.push(dungeon.shift()!)
  }

  return { ...state, dungeon, room }
}

function remainingMonsterPenalty(state: GameState): number {
  const leftover = [...state.dungeon, ...state.room]
  if (state.combatMonster) leftover.push(state.combatMonster)

  return leftover
    .filter((c) => cardKind(c) === 'monster')
    .reduce((sum, c) => sum + c.rank, 0)
}

function finalizeIfDead(state: GameState): GameState {
  if (state.health > 0) return state

  const penalty = remainingMonsterPenalty(state)
  const score = state.health - penalty

  return {
    ...state,
    phase: 'lost',
    combatMonster: null,
    score,
    message: `You fell in the dungeon. Score: ${score}`,
  }
}

function checkVictoryOrAdvance(state: GameState): GameState {
  if (state.health <= 0) return finalizeIfDead(state)

  // Still resolving this room
  if (state.cardsTakenThisRoom < CARDS_PER_TURN && state.room.length > 0) {
    return state
  }

  // Dungeon empty: face every remaining card (no carry-over)
  if (state.dungeon.length === 0) {
    if (state.room.length === 0) {
      let score = state.health
      if (state.health === state.maxHealth && state.lastResolvedWasPotion) {
        score = state.health + state.lastPotionValue
      }
      return {
        ...state,
        phase: 'won',
        score,
        message: `Dungeon cleared. Score: ${score}`,
      }
    }

    // Keep facing leftover cards until none remain
    return {
      ...state,
      cardsTakenThisRoom: 0,
      potionUsedThisRoom: false,
      canAvoid: false,
      message: 'The last chamber — face every remaining card.',
    }
  }

  // Normal room advance: leave one card, refill to 4
  const next: GameState = {
    ...state,
    cardsTakenThisRoom: 0,
    potionUsedThisRoom: false,
    canAvoid: true,
    message: 'A new room opens.',
  }

  return dealToRoom(next)
}

function removeFromRoom(room: Card[], cardId: string): Card[] {
  return room.filter((c) => c.id !== cardId)
}

export function canUseWeapon(weapon: EquippedWeapon | null, monster: Card): boolean {
  if (!weapon) return false
  if (weapon.kills.length === 0) return true
  // Official wording: "lower value (less than equal)" → ≤ last kill
  return monster.rank <= weapon.kills[0].rank
}

export function createInitialState(random: () => number = Math.random): GameState {
  const dungeon = shuffle(createDungeonDeck(), random)
  const dealt = dealToRoom({
    dungeon,
    room: [],
    discard: [],
    health: MAX_HEALTH,
    maxHealth: MAX_HEALTH,
    weapon: null,
    cardsTakenThisRoom: 0,
    potionUsedThisRoom: false,
    canAvoid: true,
    phase: 'room',
    combatMonster: null,
    lastResolvedWasPotion: false,
    lastPotionValue: 0,
    message: 'Choose three cards. Leave one behind.',
    score: null,
  })

  return dealt
}

export function startGame(random: () => number = Math.random): GameState {
  return createInitialState(random)
}

export function avoidRoom(state: GameState): GameState {
  if (state.phase !== 'room') return state
  if (!state.canAvoid) return { ...state, message: 'You cannot flee two rooms in a row.' }
  if (state.cardsTakenThisRoom > 0) {
    return { ...state, message: 'Too late to flee — you already engaged this room.' }
  }
  if (state.room.length === 0) return state

  const dungeon = [...state.dungeon, ...state.room]
  const next = dealToRoom({
    ...state,
    dungeon,
    room: [],
    canAvoid: false,
    cardsTakenThisRoom: 0,
    potionUsedThisRoom: false,
    lastResolvedWasPotion: false,
    message: 'You fled. The room slides to the bottom of the dungeon.',
  })

  return next
}

export function selectCard(state: GameState, cardId: string): GameState {
  if (state.phase !== 'room') return state

  const card = state.room.find((c) => c.id === cardId)
  if (!card) return state

  const kind = cardKind(card)

  if (kind === 'weapon') {
    return resolveWeapon(state, card)
  }

  if (kind === 'potion') {
    return resolvePotion(state, card)
  }

  // Monster — may need combat choice
  if (canUseWeapon(state.weapon, card)) {
    return {
      ...state,
      phase: 'combat',
      combatMonster: card,
      message: 'Fight with your weapon, or barehanded?',
    }
  }

  return fightBarehanded(state, card)
}

export function cancelCombat(state: GameState): GameState {
  if (state.phase !== 'combat' || !state.combatMonster) return state
  return {
    ...state,
    phase: 'room',
    combatMonster: null,
    message: 'Choose a card to face.',
  }
}

export function fightWithWeapon(state: GameState): GameState {
  if (state.phase !== 'combat' || !state.combatMonster || !state.weapon) return state
  if (!canUseWeapon(state.weapon, state.combatMonster)) {
    return { ...state, message: 'Your weapon cannot face that monster.' }
  }

  const monster = state.combatMonster
  const weapon = state.weapon
  const damage = Math.max(0, monster.rank - weapon.card.rank)
  const health = state.health - damage

  const next: GameState = {
    ...state,
    health,
    room: removeFromRoom(state.room, monster.id),
    weapon: {
      card: weapon.card,
      kills: [monster, ...weapon.kills],
    },
    cardsTakenThisRoom: state.cardsTakenThisRoom + 1,
    phase: 'room',
    combatMonster: null,
    lastResolvedWasPotion: false,
    canAvoid: false,
    message:
      damage === 0
        ? `Slew the ${monster.rank} with your weapon — no damage.`
        : `Fought the ${monster.rank} with your weapon. Took ${damage} damage.`,
  }

  return checkVictoryOrAdvance(finalizeIfDead(next))
}

export function fightBarehandedAction(state: GameState): GameState {
  if (state.phase !== 'combat' || !state.combatMonster) return state
  return fightBarehanded(state, state.combatMonster)
}

function fightBarehanded(state: GameState, monster: Card): GameState {
  const damage = monster.rank
  const health = state.health - damage

  const next: GameState = {
    ...state,
    health,
    room: removeFromRoom(state.room, monster.id),
    discard: [...state.discard, monster],
    cardsTakenThisRoom: state.cardsTakenThisRoom + 1,
    phase: 'room',
    combatMonster: null,
    lastResolvedWasPotion: false,
    canAvoid: false,
    message: `Fought barehanded. Took ${damage} damage.`,
  }

  return checkVictoryOrAdvance(finalizeIfDead(next))
}

function resolveWeapon(state: GameState, card: Card): GameState {
  const discard = [...state.discard]
  if (state.weapon) {
    discard.push(state.weapon.card, ...state.weapon.kills)
  }

  const next: GameState = {
    ...state,
    room: removeFromRoom(state.room, card.id),
    discard,
    weapon: { card, kills: [] },
    cardsTakenThisRoom: state.cardsTakenThisRoom + 1,
    lastResolvedWasPotion: false,
    canAvoid: false,
    message: `Equipped a ${card.rank} weapon.`,
  }

  return checkVictoryOrAdvance(next)
}

function resolvePotion(state: GameState, card: Card): GameState {
  let health = state.health
  let healed = 0
  let message: string

  if (state.potionUsedThisRoom) {
    message = 'Second potion — discarded with no effect.'
  } else {
    const before = health
    health = Math.min(state.maxHealth, health + card.rank)
    healed = health - before
    message =
      healed === 0
        ? `Drank a ${card.rank} potion, but you were already at full health.`
        : `Drank a ${card.rank} potion. Healed ${healed}.`
  }

  const next: GameState = {
    ...state,
    health,
    room: removeFromRoom(state.room, card.id),
    discard: [...state.discard, card],
    cardsTakenThisRoom: state.cardsTakenThisRoom + 1,
    potionUsedThisRoom: true,
    lastResolvedWasPotion: !state.potionUsedThisRoom,
    lastPotionValue: state.potionUsedThisRoom ? state.lastPotionValue : card.rank,
    canAvoid: false,
    message,
  }

  return checkVictoryOrAdvance(next)
}

export function remainingToTake(state: GameState): number {
  if (state.dungeon.length === 0) return state.room.length
  return Math.max(0, CARDS_PER_TURN - state.cardsTakenThisRoom)
}
