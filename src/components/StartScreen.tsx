interface StartScreenProps {
  onStart: () => void
  onHowTo: () => void
}

export function StartScreen({ onStart, onHowTo }: StartScreenProps) {
  return (
    <section className="start-screen">
      <div className="start-screen__atmosphere" aria-hidden="true" />
      <div className="start-screen__content">
        <p className="start-screen__brand">Scoundrel</p>
        <h1 className="start-screen__headline">Clear the dungeon. Keep your blood.</h1>
        <p className="start-screen__lede">
          A solo rogue-like card crawl — forty-four cards, twenty health, one way out.
        </p>
        <div className="start-screen__actions">
          <button type="button" className="btn btn--primary" onClick={onStart}>
            Enter the dungeon
          </button>
          <button type="button" className="btn btn--ghost" onClick={onHowTo}>
            How to play
          </button>
        </div>
      </div>
    </section>
  )
}
