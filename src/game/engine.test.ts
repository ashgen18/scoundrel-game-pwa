/**
 * Lightweight assertions for core Scoundrel rules.
 * Run: npx tsx src/game/engine.test.ts
 */
import {
  avoidRoom,
  canUseWeapon,
  createInitialState,
  fightBarehandedAction,
  fightWithWeapon,
  selectCard,
  MAX_HEALTH,
} from './engine'
import type { Card, GameState } from './types'

function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) throw new Error(msg)
}

function card(suit: Card['suit'], rank: Card['rank'], id = `${suit}-${rank}`): Card {
  return { id, suit, rank }
}

function seededRandom(seed: number): () => number {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

// Fresh weapon can fight anything
assert(canUseWeapon({ card: card('diamonds', 5), kills: [] }, card('spades', 14)), 'fresh weapon')

// Bound weapon: ≤ last kill
assert(
  canUseWeapon({ card: card('diamonds', 5), kills: [card('spades', 6)] }, card('clubs', 6)),
  'equal allowed',
)
assert(
  canUseWeapon({ card: card('diamonds', 5), kills: [card('spades', 6)] }, card('clubs', 5)),
  'lower allowed',
)
assert(
  !canUseWeapon({ card: card('diamonds', 5), kills: [card('spades', 6)] }, card('clubs', 7)),
  'higher blocked',
)

// New game deals a full room
const game = createInitialState(seededRandom(42))
assert(game.room.length === 4, 'room size 4')
assert(game.dungeon.length === 40, 'dungeon 40')
assert(game.health === MAX_HEALTH, 'start health')

// Flee once, then cannot flee again immediately
const fled = avoidRoom(game)
assert(fled.room.length === 4, 'fled redeals')
assert(!fled.canAvoid, 'no double flee')
const fled2 = avoidRoom(fled)
assert(fled2.message.includes('cannot flee'), 'flee blocked')

// Equip weapon via select
let state: GameState = {
  ...createInitialState(seededRandom(1)),
  room: [card('diamonds', 8, 'w'), card('spades', 10, 'm'), card('hearts', 5, 'p'), card('clubs', 3, 'm2')],
  dungeon: [card('clubs', 4, 'c4'), card('hearts', 2, 'h2'), card('spades', 2, 's2')],
  canAvoid: true,
}
state = selectCard(state, 'w')
assert(state.weapon?.card.id === 'w', 'weapon equipped')
assert(state.cardsTakenThisRoom === 1, 'taken 1')

// Combat with weapon
state = selectCard(state, 'm')
assert(state.phase === 'combat', 'enter combat')
state = fightWithWeapon(state)
assert(state.health === MAX_HEALTH - 2, '10-8=2 damage')
assert(state.weapon?.kills[0].id === 'm', 'kill recorded')

// Barehanded
state = {
  ...state,
  phase: 'room',
  room: [card('spades', 4, 'm3'), card('hearts', 3, 'p2')],
  cardsTakenThisRoom: 0,
}
state = selectCard(state, 'm3')
// Weapon bound to 10, so 4 is usable — force barehand via combat
assert(state.phase === 'combat', 'combat again')
state = fightBarehandedAction(state)
assert(state.health === MAX_HEALTH - 2 - 4, 'barehand damage')

// Potion cap + one per room
state = {
  ...createInitialState(),
  health: 18,
  room: [card('hearts', 10, 'p1'), card('hearts', 5, 'p2'), card('clubs', 2, 'x'), card('clubs', 3, 'y')],
  dungeon: Array.from({ length: 10 }, (_, i) => card('clubs', 2, `d${i}`)),
  potionUsedThisRoom: false,
  cardsTakenThisRoom: 0,
  phase: 'room',
}
state = selectCard(state, 'p1')
assert(state.health === 20, 'potion capped at 20')
state = selectCard(state, 'p2')
assert(state.health === 20, 'second potion no heal')
assert(state.potionUsedThisRoom, 'potion flagged')

console.log('All engine tests passed.')
