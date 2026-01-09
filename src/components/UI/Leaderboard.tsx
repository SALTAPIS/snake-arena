import { useGameStore } from '../../store'
import './Leaderboard.css'

export function Leaderboard() {
  const { leaderboard } = useGameStore()

  if (leaderboard.length === 0) return null

  return (
    <div className="leaderboard">
      <h3 className="leaderboard-title">Leaderboard</h3>
      <ol className="leaderboard-list">
        {leaderboard.map((entry, index) => (
          <li
            key={entry.id}
            className={`leaderboard-entry ${entry.isPlayer ? 'is-player' : ''}`}
          >
            <span className="rank">#{index + 1}</span>
            <span
              className="color-dot"
              style={{ backgroundColor: entry.color.primary }}
            />
            <span className="name">{entry.name}</span>
            <span className="length">{entry.length}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}
