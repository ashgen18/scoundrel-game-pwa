export type Suit = 'hearts' | 'diamonds' | 'clubs' | 'spades'

export type Rank = 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14

export type CardKind = 'monster' | 'weapon' | 'potion'

export interface Card {
  id: string
  suit: Suit
  rank: Rank
}

export interface EquippedWeapon {
  card: Card
  /** Most recent kill first */
  kills: Card[]
}

export type GamePhase = 'start' | 'room' | 'combat' | 'won' | 'lost'

export interface GameState {
  dungeon: Card[]
  room: Card[]
  discard: Card[]
  health: number
  maxHealth: number
  weapon: EquippedWeapon | null
  cardsTakenThisRoom: number
  potionUsedThisRoom: boolean
  canAvoid: boolean
  phase: GamePhase
  combatMonster: Card | null
  lastResolvedWasPotion: boolean
  lastPotionValue: number
  message: string
  score: number | null
}
