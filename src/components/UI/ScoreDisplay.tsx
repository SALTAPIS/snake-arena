import { useGameStore } from '../../store'
import './ScoreDisplay.css'

export function ScoreDisplay() {
  const { playerScore } = useGameStore()

  return (
    <div className="score-display">
      <span className="score-label">Length</span>
      <span className="score-value">{playerScore}</span>
    </div>
  )
}
