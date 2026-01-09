import { useCallback } from 'react'
import { useGameStore } from './store'
import {
  GameCanvas,
  Leaderboard,
  Minimap,
  ScoreDisplay,
  MainMenu,
  GameOver,
} from './components'
import './App.css'

function App() {
  const { status, setStatus, resetGame } = useGameStore()

  const handlePlay = useCallback(() => {
    resetGame()
    setStatus('playing')
  }, [resetGame, setStatus])

  const handleRestart = useCallback(() => {
    // Trigger game restart via window function
    if ((window as any).restartGame) {
      (window as any).restartGame()
    }
  }, [])

  const handleMenu = useCallback(() => {
    resetGame()
    setStatus('menu')
  }, [resetGame, setStatus])

  return (
    <div className="app">
      {status === 'menu' && (
        <MainMenu onPlay={handlePlay} />
      )}

      {(status === 'playing' || status === 'gameOver') && (
        <>
          <GameCanvas />
          <div className="hud">
            <ScoreDisplay />
            <Leaderboard />
            <Minimap />
          </div>
        </>
      )}

      {status === 'gameOver' && (
        <GameOver onRestart={handleRestart} onMenu={handleMenu} />
      )}
    </div>
  )
}

export default App
