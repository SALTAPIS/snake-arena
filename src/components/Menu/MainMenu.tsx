import { useState, useEffect, useCallback } from 'react'
import { useGameStore } from '../../store'
import { AudioManager } from '../../audio'
import { Preferences } from './Preferences'
import './MainMenu.css'

interface MainMenuProps {
  onPlay: () => void
}

export function MainMenu({ onPlay }: MainMenuProps) {
  const { controlScheme, setControlScheme } = useGameStore()
  const [showPreferences, setShowPreferences] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)

  // Track fullscreen state
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement)
    }
    document.addEventListener('fullscreenchange', handleFullscreenChange)
    setIsFullscreen(!!document.fullscreenElement)
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange)
  }, [])

  const toggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen()
      } else {
        await document.exitFullscreen()
      }
    } catch (err) {
      console.error('Fullscreen error:', err)
    }
  }, [])

  // Unlock audio on first interaction (important for iOS)
  const handlePlay = useCallback(() => {
    AudioManager.unlock()
    onPlay()
  }, [onPlay])

  return (
    <div className="main-menu">
      <div className="menu-content">
        <h1 className="game-title">
          <span className="title-snake">Snake</span>
          <span className="title-arena">Arena</span>
        </h1>

        <p className="game-subtitle">
          Eat, grow, survive!
        </p>

        <button className="play-button" onClick={handlePlay}>
          Play
        </button>

        <div className="controls-select">
          <span className="controls-label">Controls:</span>
          <div className="controls-options">
            <button
              className={`control-option ${controlScheme === 'mouse' ? 'active' : ''}`}
              onClick={() => setControlScheme('mouse')}
            >
              Mouse
            </button>
            <button
              className={`control-option ${controlScheme === 'keyboard' ? 'active' : ''}`}
              onClick={() => setControlScheme('keyboard')}
            >
              WASD
            </button>
          </div>
        </div>

        <div className="menu-actions">
          <button
            className="fullscreen-button"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? 'Vollbild beenden' : 'Vollbild'}
          >
            {isFullscreen ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />
              </svg>
            )}
          </button>
          <button
            className="preferences-button"
            onClick={() => setShowPreferences(true)}
          >
            Einstellungen
          </button>
        </div>

        <div className="instructions">
          <h3>How to Play</h3>
          <ul>
            <li>Move your snake to collect food</li>
            <li>Eat smaller snakes to grow faster</li>
            <li>Avoid hitting other snakes or yourself</li>
            <li>Golden pellets give extra points!</li>
          </ul>
        </div>
      </div>

      <div className="menu-decoration">
        <div className="decoration-snake"></div>
      </div>

      {showPreferences && (
        <Preferences onClose={() => setShowPreferences(false)} />
      )}
    </div>
  )
}
