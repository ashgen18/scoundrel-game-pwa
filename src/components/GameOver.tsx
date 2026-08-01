interface GameOverProps {
  won: boolean
  score: number
  onRestart: () => void
  onHome: () => void
}

export function GameOver({ won, score, onRestart, onHome }: GameOverProps) {
  return (
    <div className="modal" role="dialog" aria-modal="true" aria-labelledby="result-title">
      <div className="modal__panel modal__panel--result">
        <p className="result-brand">Scoundrel</p>
        <h2 id="result-title">{won ? 'Dungeon cleared' : 'You fell'}</h2>
        <p className="result-score">
          Score <span>{score}</span>
        </p>
        <p className="result-copy">
          {won
            ? 'You walked out with your life — and a number to beat next time.'
            : 'The remaining monsters carve their value from your score. Try again.'}
        </p>
        <div className="start-screen__actions">
          <button type="button" className="btn btn--primary" onClick={onRestart}>
            Descend again
          </button>
          <button type="button" className="btn btn--ghost" onClick={onHome}>
            Title
          </button>
        </div>
      </div>
    </div>
  )
}
