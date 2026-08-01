import { canUseWeapon, remainingToTake } from '../game/engine'
import { rankLabel, suitSymbol } from '../game/deck'
import type { GameState } from '../game/types'
import { PlayingCard } from './PlayingCard'

interface GameBoardProps {
  state: GameState
  onSelectCard: (cardId: string) => void
  onAvoid: () => void
  onFightWeapon: () => void
  onFightBare: () => void
  onCancelCombat: () => void
  onHowTo: () => void
  onQuit: () => void
}

export function GameBoard({
  state,
  onSelectCard,
  onAvoid,
  onFightWeapon,
  onFightBare,
  onCancelCombat,
  onHowTo,
  onQuit,
}: GameBoardProps) {
  const healthPct = Math.max(0, Math.min(100, (state.health / state.maxHealth) * 100))
  const toTake = remainingToTake(state)
  const weaponUsable =
    state.combatMonster && canUseWeapon(state.weapon, state.combatMonster)

  return (
    <div className="board">
      <header className="board__top">
        <div className="board__brand-block">
          <p className="board__brand">Scoundrel</p>
          <p className="board__message" role="status">
            {state.message}
          </p>
        </div>
        <div className="board__meta">
          <button type="button" className="btn btn--ghost btn--small" onClick={onHowTo}>
            Rules
          </button>
          <button type="button" className="btn btn--ghost btn--small" onClick={onQuit}>
            Quit
          </button>
        </div>
      </header>

      <div className="board__vitals">
        <div className="health">
          <div className="health__label">
            <span>Health</span>
            <span>
              {Math.max(0, state.health)} / {state.maxHealth}
            </span>
          </div>
          <div className="health__track" aria-hidden="true">
            <div className="health__fill" style={{ width: `${healthPct}%` }} />
          </div>
        </div>
        <div className="pile-stats">
          <div className="pile-stat">
            <span className="pile-stat__n">{state.dungeon.length}</span>
            <span className="pile-stat__l">Dungeon</span>
          </div>
          <div className="pile-stat">
            <span className="pile-stat__n">{state.discard.length}</span>
            <span className="pile-stat__l">Discard</span>
          </div>
          <div className="pile-stat">
            <span className="pile-stat__n">{toTake}</span>
            <span className="pile-stat__l">To face</span>
          </div>
        </div>
      </div>

      <section className="weapon-rail" aria-label="Equipped weapon">
        <h2 className="section-label">Weapon</h2>
        {state.weapon ? (
          <div className="weapon-rail__row">
            <PlayingCard card={state.weapon.card} compact />
            <div className="weapon-kills">
              {state.weapon.kills.length === 0 ? (
                <p className="weapon-kills__hint">Fresh steel — any monster.</p>
              ) : (
                <>
                  <p className="weapon-kills__hint">
                    Bound ≤ {state.weapon.kills[0].rank}
                  </p>
                  <div className="weapon-kills__stack">
                    {state.weapon.kills.map((kill) => (
                      <span key={kill.id} className="kill-chip">
                        {rankLabel(kill.rank)}
                        {suitSymbol(kill.suit)}
                      </span>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        ) : (
          <p className="weapon-rail__empty">No weapon equipped. Monsters hit at full strength.</p>
        )}
      </section>

      <section className="room" aria-label="Current room">
        <div className="room__head">
          <h2 className="section-label">Room</h2>
          <button
            type="button"
            className="btn btn--flee"
            onClick={onAvoid}
            disabled={!state.canAvoid || state.cardsTakenThisRoom > 0 || state.phase !== 'room'}
          >
            Flee room
          </button>
        </div>
        <div className="room__cards">
          {state.room.map((card, i) => (
            <div
              key={card.id}
              className="room__slot"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <PlayingCard
                card={card}
                onClick={() => onSelectCard(card.id)}
                disabled={state.phase !== 'room'}
                selected={state.combatMonster?.id === card.id}
                dimmed={state.phase === 'combat' && state.combatMonster?.id !== card.id}
              />
            </div>
          ))}
        </div>
      </section>

      {state.phase === 'combat' && state.combatMonster && (
        <div className="combat-bar" role="region" aria-label="Combat choice">
          <p>
            Face the {rankLabel(state.combatMonster.rank)}
            {suitSymbol(state.combatMonster.suit)} monster
          </p>
          <div className="combat-bar__actions">
            {weaponUsable && state.weapon && (
              <button type="button" className="btn btn--primary" onClick={onFightWeapon}>
                Use weapon (−
                {Math.max(0, state.combatMonster.rank - state.weapon.card.rank)} HP)
              </button>
            )}
            <button type="button" className="btn btn--danger" onClick={onFightBare}>
              Barehanded (−{state.combatMonster.rank})
            </button>
            <button type="button" className="btn btn--ghost" onClick={onCancelCombat}>
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
