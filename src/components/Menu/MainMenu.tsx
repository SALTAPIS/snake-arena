import { useState } from 'react'
import { useGameStore } from '../../store'
import { Preferences } from './Preferences'
import './MainMenu.css'

interface MainMenuProps {
  onPlay: () => void
}

export function MainMenu({ onPlay }: MainMenuProps) {
  const { controlScheme, setControlScheme } = useGameStore()
  const [showPreferences, setShowPreferences] = useState(false)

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

        <button className="play-button" onClick={onPlay}>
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

        <button
          className="preferences-button"
          onClick={() => setShowPreferences(true)}
        >
          Einstellungen
        </button>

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
