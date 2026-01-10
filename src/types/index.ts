// Vector2 for positions and directions
export interface Vector2 {
  x: number
  y: number
}

// Snake color scheme
export interface SnakeColor {
  primary: string
  secondary: string
  shadow: string
  eye: string
}

// Snake segment
export interface Segment {
  position: Vector2
  radius: number
}

// Base snake interface
export interface ISnake {
  id: string
  segments: Segment[]
  direction: Vector2
  targetDirection: Vector2
  speed: number
  length: number
  color: SnakeColor
  isAlive: boolean
  isPlayer: boolean
}

// Food types
export type CollectibleType = 'food' | 'powerPellet' | 'remains'

export interface Collectible {
  id: string
  position: Vector2
  type: CollectibleType
  value: number
  radius: number
  color: string
}

// Game state
export type GameStatus = 'menu' | 'playing' | 'paused' | 'gameOver'

// Leaderboard entry
export interface LeaderboardEntry {
  id: string
  name: string
  length: number
  color: SnakeColor
  isPlayer: boolean
}

// Input state
export interface InputState {
  mousePosition: Vector2
  keys: Set<string>
  controlScheme: 'mouse' | 'keyboard'
}

// Collision result
export interface CollisionResult {
  type: 'self' | 'snake' | 'boundary' | 'food'
  snakeId: string
  otherSnakeId?: string
  collectibleId?: string
}

// AI difficulty
export type AIDifficulty = 'easy' | 'medium' | 'hard'

// AI behavior type
export type AIBehaviorType = 'seek-food' | 'hunt' | 'avoid' | 'wander'

// Camera state
export interface CameraState {
  position: Vector2
  zoom: number
  targetZoom: number
}

// Particle
export interface Particle {
  id: string
  position: Vector2
  velocity: Vector2
  color: string
  size: number
  life: number
  maxLife: number
}

// Game bounds
export interface Bounds {
  minX: number
  minY: number
  maxX: number
  maxY: number
}

// Background pattern types
export type BackgroundPattern = 'grid' | 'dots' | 'lines' | 'waves' | 'none'

// Background preset
export interface BackgroundPreset {
  id: string
  name: string
  bgColor: string
  gridColor: string
  boundaryColor: string
  pattern: BackgroundPattern
}

// Skin pattern types
export type SkinPattern = 'stripes' | 'gradient' | 'dots' | 'solid'

// Player skin
export interface PlayerSkin {
  id: string
  name: string
  colors: SnakeColor
  pattern: SkinPattern
}

// High score entry (from database)
export interface HighScoreEntry {
  id: string
  player_name: string
  score: number
  created_at: string
}
