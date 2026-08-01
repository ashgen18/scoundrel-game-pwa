import { useState } from 'react'
import { GameBoard } from './components/GameBoard'
import { GameOver } from './components/GameOver'
import { HowToPlay } from './components/HowToPlay'
import { OfflineBadge } from './components/OfflineBadge'
import { StartScreen } from './components/StartScreen'
import {
  avoidRoom,
  cancelCombat,
  fightBarehandedAction,
  fightWithWeapon,
  selectCard,
  startGame,
} from './game/engine'
import type { GameState } from './game/types'
import './App.css'

type Screen = 'title' | 'play'

function App() {
  const [screen, setScreen] = useState<Screen>('title')
  const [state, setState] = useState<GameState | null>(null)
  const [showHowTo, setShowHowTo] = useState(false)

  const begin = () => {
    setState(startGame())
    setScreen('play')
  }

  const quit = () => {
    setScreen('title')
    setState(null)
  }

  return (
    <div className="app">
      <OfflineBadge />

      {screen === 'title' && (
        <StartScreen onStart={begin} onHowTo={() => setShowHowTo(true)} />
      )}

      {screen === 'play' && state && (
        <>
          <GameBoard
            state={state}
            onSelectCard={(id) => setState((s) => (s ? selectCard(s, id) : s))}
            onAvoid={() => setState((s) => (s ? avoidRoom(s) : s))}
            onFightWeapon={() => setState((s) => (s ? fightWithWeapon(s) : s))}
            onFightBare={() => setState((s) => (s ? fightBarehandedAction(s) : s))}
            onCancelCombat={() => setState((s) => (s ? cancelCombat(s) : s))}
            onHowTo={() => setShowHowTo(true)}
            onQuit={quit}
          />
          {(state.phase === 'won' || state.phase === 'lost') && state.score !== null && (
            <GameOver
              won={state.phase === 'won'}
              score={state.score}
              onRestart={begin}
              onHome={quit}
            />
          )}
        </>
      )}

      {showHowTo && <HowToPlay onClose={() => setShowHowTo(false)} />}
    </div>
  )
}

export default App
