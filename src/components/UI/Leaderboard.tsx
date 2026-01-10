import { useMemo } from 'react'
import { useGameStore } from '../../store'
import { PLAYER_COLOR } from '../../constants'
import './Leaderboard.css'

interface LeaderboardItem {
  id: string
  name: string
  score: number
  isCurrentPlayer: boolean
}

export function Leaderboard() {
  const { highScores, playerScore, playerName } = useGameStore()

  // Combine high scores with current player and sort
  const rankings = useMemo(() => {
    const items: LeaderboardItem[] = highScores.map(entry => ({
      id: entry.id,
      name: entry.player_name,
      score: entry.score,
      isCurrentPlayer: false,
    }))

    // Add current player
    items.push({
      id: 'current-player',
      name: playerName || 'You',
      score: playerScore,
      isCurrentPlayer: true,
    })

    // Sort by score descending and take top 10
    return items
      .sort((a, b) => b.score - a.score)
      .slice(0, 10)
  }, [highScores, playerScore, playerName])

  return (
    <div className="leaderboard">
      <h3 className="leaderboard-title">Leaderboard</h3>
      <ol className="leaderboard-list">
        {rankings.map((entry, index) => (
          <li
            key={entry.id}
            className={`leaderboard-entry ${entry.isCurrentPlayer ? 'is-player' : ''}`}
          >
            <span className="rank">#{index + 1}</span>
            {entry.isCurrentPlayer && (
              <span
                className="color-dot"
                style={{ backgroundColor: PLAYER_COLOR.primary }}
              />
            )}
            <span className="name">{entry.name}</span>
            <span className="length">{entry.score}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}
