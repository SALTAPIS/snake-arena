import './GameControls.css'

interface GameControlsProps {
  onPause: () => void
}

export function GameControls({ onPause }: GameControlsProps) {
  return (
    <div className="game-controls">
      <button
        className="control-button pause-btn"
        onClick={onPause}
        aria-label="Pause"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
          <rect x="6" y="4" width="4" height="16" rx="1" />
          <rect x="14" y="4" width="4" height="16" rx="1" />
        </svg>
      </button>
    </div>
  )
}
