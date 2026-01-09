import { useGameStore } from '../../store'
import './GameOver.css'

interface GameOverProps {
  onRestart: () => void
  onMenu: () => void
}

export function GameOver({ onRestart, onMenu }: GameOverProps) {
  const { playerScore, leaderboard } = useGameStore()

  // Find player rank
  const playerRank = leaderboard.findIndex(e => e.isPlayer) + 1

  return (
    <div className="game-over">
      <div className="game-over-content">
        <h1 className="game-over-title">Game Over</h1>

        <div className="final-score">
          <span className="score-label">Final Length</span>
          <span className="score-value">{playerScore}</span>
        </div>

        {playerRank > 0 && (
          <div className="final-rank">
            Finished #{playerRank} on leaderboard
          </div>
        )}

        <div className="game-over-buttons">
          <button className="restart-button" onClick={onRestart}>
            Play Again
          </button>
          <button className="menu-button" onClick={onMenu}>
            Main Menu
          </button>
        </div>

        <div className="game-over-tip">
          Tip: Collect golden pellets for bonus points!
        </div>
      </div>
    </div>
  )
}
