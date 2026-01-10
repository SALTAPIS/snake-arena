import { useCallback, useEffect } from 'react'
import { useGameStore } from './store'
import { AudioManager } from './audio'
import {
  GameCanvas,
  Leaderboard,
  Minimap,
  ScoreDisplay,
  MainMenu,
  GameOver,
  PauseMenu,
  GameControls,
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
    AudioManager.stopMusic()
    resetGame()
    setStatus('menu')
  }, [resetGame, setStatus])

  const handlePause = useCallback(() => {
    if ((window as any).pauseGame) {
      (window as any).pauseGame()
    }
    AudioManager.stopMusic()
    setStatus('paused')
  }, [setStatus])

  const handleResume = useCallback(() => {
    if ((window as any).resumeGame) {
      (window as any).resumeGame()
    }
    AudioManager.startMusic()
    setStatus('playing')
  }, [setStatus])

  // ESC key to pause/resume
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (status === 'playing') {
          handlePause()
        } else if (status === 'paused') {
          handleResume()
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [status, handlePause, handleResume])

  return (
    <div className="app">
      {status === 'menu' && (
        <MainMenu onPlay={handlePlay} />
      )}

      {(status === 'playing' || status === 'paused' || status === 'gameOver') && (
        <>
          <GameCanvas />
          <div className="hud">
            <ScoreDisplay />
            <Leaderboard />
            <Minimap />
          </div>
          {status === 'playing' && (
            <GameControls onPause={handlePause} />
          )}
        </>
      )}

      {status === 'paused' && (
        <PauseMenu onResume={handleResume} onExit={handleMenu} />
      )}

      {status === 'gameOver' && (
        <GameOver onRestart={handleRestart} onMenu={handleMenu} />
      )}
    </div>
  )
}

export default App
