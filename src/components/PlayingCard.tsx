import { cardKind, kindLabel, rankLabel, suitSymbol } from '../game/deck'
import type { Card } from '../game/types'

interface PlayingCardProps {
  card: Card
  onClick?: () => void
  disabled?: boolean
  selected?: boolean
  compact?: boolean
  dimmed?: boolean
}

export function PlayingCard({
  card,
  onClick,
  disabled,
  selected,
  compact,
  dimmed,
}: PlayingCardProps) {
  const kind = cardKind(card)
  const red = card.suit === 'hearts' || card.suit === 'diamonds'
  const interactive = Boolean(onClick) && !disabled

  return (
    <button
      type="button"
      className={[
        'playing-card',
        `playing-card--${kind}`,
        red ? 'playing-card--red' : 'playing-card--black',
        compact ? 'playing-card--compact' : '',
        selected ? 'playing-card--selected' : '',
        dimmed ? 'playing-card--dimmed' : '',
        interactive ? 'playing-card--interactive' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      onClick={onClick}
      disabled={!interactive}
      aria-label={`${rankLabel(card.rank)} of ${card.suit}, ${kindLabel(kind)}`}
    >
      <span className="playing-card__corner playing-card__corner--tl">
        <span className="playing-card__rank">{rankLabel(card.rank)}</span>
        <span className="playing-card__suit">{suitSymbol(card.suit)}</span>
      </span>
      <span className="playing-card__center">
        <span className="playing-card__glyph">{suitSymbol(card.suit)}</span>
        <span className="playing-card__kind">{kindLabel(kind)}</span>
        <span className="playing-card__value">{card.rank}</span>
      </span>
      <span className="playing-card__corner playing-card__corner--br">
        <span className="playing-card__rank">{rankLabel(card.rank)}</span>
        <span className="playing-card__suit">{suitSymbol(card.suit)}</span>
      </span>
    </button>
  )
}
