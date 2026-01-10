import { useEffect, useState, useMemo, useRef } from 'react'
import { useGameStore } from '../../store'
import { addHighScore, getHighScores } from '../../lib/db'
import './GameOver.css'

interface GameOverProps {
  onRestart: () => void
  onMenu: () => void
}

export function GameOver({ onRestart, onMenu }: GameOverProps) {
  const { playerScore, playerName, highScores, setHighScores } = useGameStore()
  const [isNewHighScore, setIsNewHighScore] = useState(false)
  const savingRef = useRef(false)

  // Save score to DB on mount (only once)
  useEffect(() => {
    if (savingRef.current || !playerName.trim()) return
    savingRef.current = true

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
    }

    saveScore()
  }, [])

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
          <div className="top-10-celebration">
            <div className="celebration-stars">
              <span className="star">&#9733;</span>
              <span className="star">&#9733;</span>
              <span className="star">&#9733;</span>
            </div>
            <div className="new-high-score">TOP 10!</div>
            <div className="celebration-text">You made it to the leaderboard!</div>
          </div>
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
