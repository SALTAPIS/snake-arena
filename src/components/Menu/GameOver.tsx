import { useEffect, useState, useMemo } from 'react'
import { useGameStore } from '../../store'
import { addHighScore, getHighScores } from '../../lib/db'
import './GameOver.css'

interface GameOverProps {
  onRestart: () => void
  onMenu: () => void
}

export function GameOver({ onRestart, onMenu }: GameOverProps) {
  const { playerScore, playerName, highScores, setHighScores } = useGameStore()
  const [scoreSaved, setScoreSaved] = useState(false)
  const [isNewHighScore, setIsNewHighScore] = useState(false)

  // Save score to DB on mount
  useEffect(() => {
    if (scoreSaved || !playerName.trim()) return

    const saveScore = async () => {
      // Check if this is a new high score (top 10)
      const lowestHighScore = highScores.length >= 10
        ? highScores[highScores.length - 1]?.score ?? 0
        : 0
      const isTop10 = highScores.length < 10 || playerScore > lowestHighScore
      setIsNewHighScore(isTop10)

      // Save to DB
      await addHighScore(playerName, playerScore)

      // Reload high scores
      const newScores = await getHighScores(10)
      setHighScores(newScores)
      setScoreSaved(true)
    }

    saveScore()
  }, [playerScore, playerName, highScores, setHighScores, scoreSaved])

  // Calculate player rank among high scores
  const playerRank = useMemo(() => {
    const allScores = [...highScores.map(h => h.score), playerScore]
      .sort((a, b) => b - a)
    return allScores.indexOf(playerScore) + 1
  }, [highScores, playerScore])

  return (
    <div className="game-over">
      <div className="game-over-content">
        <h1 className="game-over-title">Game Over</h1>

        {isNewHighScore && (
          <div className="new-high-score">New High Score!</div>
        )}

        <div className="final-score">
          <span className="score-label">Final Score</span>
          <span className="score-value">{playerScore}</span>
        </div>

        {playerRank > 0 && playerRank <= 10 && (
          <div className="final-rank">
            #{playerRank} on leaderboard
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
