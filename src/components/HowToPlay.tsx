interface HowToPlayProps {
  onClose: () => void
}

export function HowToPlay({ onClose }: HowToPlayProps) {
  return (
    <div className="modal" role="dialog" aria-modal="true" aria-labelledby="howto-title">
      <div className="modal__panel">
        <header className="modal__header">
          <h2 id="howto-title">How to play</h2>
          <button type="button" className="btn btn--icon" onClick={onClose} aria-label="Close">
            ×
          </button>
        </header>
        <div className="modal__body">
          <p>
            Scoundrel by Zach Gage &amp; Kurt Bieg. Survive a 44-card dungeon (standard deck minus red
            face cards and red aces). Start at 20 health.
          </p>
          <ul>
            <li>
              <strong>♠ ♣ Monsters</strong> — deal damage equal to their value (J=11, Q=12, K=13,
              A=14).
            </li>
            <li>
              <strong>♦ Weapons</strong> — equip to reduce damage. Binding: after a kill, only monsters
              of equal or lower value may be fought with that weapon.
            </li>
            <li>
              <strong>♥ Potions</strong> — heal up to 20. Only the first potion each room heals.
            </li>
            <li>
              Each room shows four cards. Face three; the fourth carries into the next room.
            </li>
            <li>
              Flee a room to bury it under the dungeon — but never two rooms in a row.
            </li>
            <li>Clear every card to win. Reach 0 health and you lose.</li>
          </ul>
        </div>
        <footer className="modal__footer">
          <button type="button" className="btn btn--primary" onClick={onClose}>
            Got it
          </button>
        </footer>
      </div>
    </div>
  )
}
