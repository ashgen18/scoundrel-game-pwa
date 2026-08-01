import type { Card, CardKind, Rank, Suit } from './types'

const BLACK_RANKS: Rank[] = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]
const RED_RANKS: Rank[] = [2, 3, 4, 5, 6, 7, 8, 9, 10]

export function cardKind(card: Card): CardKind {
  if (card.suit === 'clubs' || card.suit === 'spades') return 'monster'
  if (card.suit === 'diamonds') return 'weapon'
  return 'potion'
}

export function createDungeonDeck(): Card[] {
  const cards: Card[] = []
  let n = 0

  for (const suit of ['clubs', 'spades'] as Suit[]) {
    for (const rank of BLACK_RANKS) {
      cards.push({ id: `${suit}-${rank}-${n++}`, suit, rank })
    }
  }

  for (const suit of ['diamonds', 'hearts'] as Suit[]) {
    for (const rank of RED_RANKS) {
      cards.push({ id: `${suit}-${rank}-${n++}`, suit, rank })
    }
  }

  return cards
}

/** Fisher–Yates shuffle; returns a new array. */
export function shuffle<T>(items: T[], random: () => number = Math.random): T[] {
  const arr = [...items]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

export function rankLabel(rank: Rank): string {
  if (rank === 11) return 'J'
  if (rank === 12) return 'Q'
  if (rank === 13) return 'K'
  if (rank === 14) return 'A'
  return String(rank)
}

export function suitSymbol(suit: Suit): string {
  switch (suit) {
    case 'hearts':
      return '♥'
    case 'diamonds':
      return '♦'
    case 'clubs':
      return '♣'
    case 'spades':
      return '♠'
  }
}

export function kindLabel(kind: CardKind): string {
  switch (kind) {
    case 'monster':
      return 'Monster'
    case 'weapon':
      return 'Weapon'
    case 'potion':
      return 'Potion'
  }
}
