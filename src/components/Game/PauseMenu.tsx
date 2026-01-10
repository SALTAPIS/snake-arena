import './PauseMenu.css'

interface PauseMenuProps {
  onResume: () => void
  onExit: () => void
}

export function PauseMenu({ onResume, onExit }: PauseMenuProps) {
  return (
    <div className="pause-overlay">
      <div className="pause-menu">
        <h2 className="pause-title">Pausiert</h2>

        <div className="pause-actions">
          <button className="pause-button resume" onClick={onResume}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polygon points="5 3 19 12 5 21 5 3" fill="currentColor" />
            </svg>
            Fortsetzen
          </button>

          <button className="pause-button exit" onClick={onExit}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            Spiel verlassen
          </button>
        </div>

        <p className="pause-hint">Drücke ESC um fortzusetzen</p>
      </div>
    </div>
  )
}
