import { useState, useEffect, useCallback } from 'react'
import { useGameStore } from '../../store'
import { AudioManager } from '../../audio'
import { getHighScores } from '../../lib/db'
import { Preferences } from './Preferences'
import './MainMenu.css'

interface MainMenuProps {
  onPlay: () => void
}

export function MainMenu({ onPlay }: MainMenuProps) {
  const { controlScheme, setControlScheme, playerName, setPlayerName, highScores, setHighScores } = useGameStore()
  const [showPreferences, setShowPreferences] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)

  // Load high scores from DB on mount
  useEffect(() => {
    getHighScores(10).then(setHighScores)
  }, [setHighScores])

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
    if (!playerName.trim()) return
    AudioManager.unlock()
    onPlay()
  }, [onPlay, playerName])

  const handleNameChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    // Limit to 20 characters
    const name = e.target.value.slice(0, 20)
    setPlayerName(name)
  }, [setPlayerName])

  const canPlay = playerName.trim().length > 0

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

        <div className="name-input-container">
          <input
            type="text"
            className="name-input"
            placeholder="Enter your name"
            value={playerName}
            onChange={handleNameChange}
            maxLength={20}
            autoComplete="off"
          />
        </div>

        <button
          className={`play-button ${!canPlay ? 'disabled' : ''}`}
          onClick={handlePlay}
          disabled={!canPlay}
        >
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

        {highScores.length > 0 && (
          <div className="high-scores">
            <h3>High Scores</h3>
            <ol className="high-scores-list">
              {highScores.map((entry, index) => (
                <li key={entry.id} className="high-score-entry">
                  <span className="high-score-rank">{index + 1}.</span>
                  <span className="high-score-name">{entry.player_name}</span>
                  <span className="high-score-value">{entry.score}</span>
                </li>
              ))}
            </ol>
          </div>
        )}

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
