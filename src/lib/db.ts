import { neon } from '@neondatabase/serverless'
import type { HighScoreEntry } from '../types'

const DATABASE_URL = import.meta.env.VITE_DATABASE_URL

// Create SQL client only if DATABASE_URL is available
const sql = DATABASE_URL ? neon(DATABASE_URL) : null

export async function getHighScores(limit = 10): Promise<HighScoreEntry[]> {
  if (!sql) {
    console.warn('Database not configured - using empty leaderboard')
    return []
  }

  try {
    const result = await sql`
      SELECT id, player_name, score, created_at
      FROM high_scores
      ORDER BY score DESC
      LIMIT ${limit}
    `
    return result as HighScoreEntry[]
  } catch (error) {
    console.error('Failed to fetch high scores:', error)
    return []
  }
}

export async function addHighScore(playerName: string, score: number): Promise<boolean> {
  if (!sql) {
    console.warn('Database not configured - score not saved')
    return false
  }

  try {
    await sql`
      INSERT INTO high_scores (player_name, score)
      VALUES (${playerName}, ${score})
    `
    return true
  } catch (error) {
    console.error('Failed to save high score:', error)
    return false
  }
}

export function isDatabaseConfigured(): boolean {
  return sql !== null
}
