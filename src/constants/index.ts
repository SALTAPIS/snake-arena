import type { SnakeColor, Bounds, BackgroundPreset, PlayerSkin } from '../types'

// Arena
export const ARENA_WIDTH = 2000
export const ARENA_HEIGHT = 2000
export const BOUNDARY_WARNING_ZONE = 100

export const ARENA_BOUNDS: Bounds = {
  minX: 0,
  minY: 0,
  maxX: ARENA_WIDTH,
  maxY: ARENA_HEIGHT,
}

// Grid
export const GRID_SIZE = 50

// Player/Snake
export const INITIAL_LENGTH = 3
export const BASE_SPEED = 150 // pixels per second
export const SEGMENT_SPACING = 12
export const BASE_SEGMENT_RADIUS = 10
export const HEAD_RADIUS_MULTIPLIER = 1.2
export const TURN_SPEED = 8 // radians per second
export const MAX_LENGTH = 500

// Growth
export const GROWTH_PER_FOOD = 1
export const GROWTH_PER_POWER_PELLET = 5

// Controls
export const DEFAULT_CONTROL_SCHEME: 'mouse' | 'keyboard' = 'mouse'

// AI
export const AI_COUNT_MIN = 10
export const AI_COUNT_MAX = 15
export const AI_RESPAWN_DELAY = 2000 // ms
export const AI_VISION_RANGE = 300

// Food
export const FOOD_COUNT_MAX = 150
export const FOOD_SPAWN_RATE = 500 // ms between spawns
export const FOOD_RADIUS = 6
export const FOOD_VALUE = 1

// Power Pellets
export const POWER_PELLET_COUNT_MAX = 5
export const POWER_PELLET_SPAWN_RATE = 10000 // ms
export const POWER_PELLET_RADIUS = 12
export const POWER_PELLET_VALUE = 5

// Camera
export const CAMERA_LERP_SPEED = 5
export const CAMERA_MIN_ZOOM = 0.5
export const CAMERA_MAX_ZOOM = 1.0
export const CAMERA_ZOOM_THRESHOLD = 50 // length at which zoom starts decreasing

// Colors
// Unique player color - cyan that stands out
export const PLAYER_COLOR: SnakeColor = {
  primary: '#00ffff',
  secondary: '#00d4d4',
  shadow: '#008b8b',
  eye: '#000',
}

// AI snake colors (no cyan to avoid confusion with player)
export const SNAKE_COLORS: SnakeColor[] = [
  { primary: '#f87171', secondary: '#ef4444', shadow: '#991b1b', eye: '#000' },
  { primary: '#4ade80', secondary: '#22c55e', shadow: '#166534', eye: '#000' },
  { primary: '#fbbf24', secondary: '#f59e0b', shadow: '#b45309', eye: '#000' },
  { primary: '#a78bfa', secondary: '#8b5cf6', shadow: '#5b21b6', eye: '#000' },
  { primary: '#f472b6', secondary: '#ec4899', shadow: '#9d174d', eye: '#000' },
  { primary: '#fb923c', secondary: '#f97316', shadow: '#c2410c', eye: '#000' },
  { primary: '#60a5fa', secondary: '#3b82f6', shadow: '#1e40af', eye: '#000' },
]

export const FOOD_COLORS = [
  '#ff6b6b', '#feca57', '#48dbfb', '#ff9ff3', '#54a0ff',
  '#5f27cd', '#00d2d3', '#ff6b81', '#ffc048', '#c8d6e5',
]

export const POWER_PELLET_COLOR = '#ffd700'

// Background (legacy - used as fallback)
export const BACKGROUND_COLOR = '#1a1a2e'
export const GRID_COLOR = '#2a2a4e'
export const BOUNDARY_COLOR = '#ff4757'

// Background Presets
export const BACKGROUND_PRESETS: Record<string, BackgroundPreset> = {
  dark: {
    id: 'dark',
    name: 'Dunkel',
    bgColor: '#1a1a2e',
    gridColor: '#2a2a4e',
    boundaryColor: '#ff4757',
    pattern: 'grid',
  },
  neon: {
    id: 'neon',
    name: 'Neon',
    bgColor: '#0a0a15',
    gridColor: '#00ffff',
    boundaryColor: '#ff00ff',
    pattern: 'dots',
  },
  retro: {
    id: 'retro',
    name: 'Retro',
    bgColor: '#2d1b4e',
    gridColor: '#4a2c7a',
    boundaryColor: '#ffd700',
    pattern: 'grid',
  },
  ocean: {
    id: 'ocean',
    name: 'Ozean',
    bgColor: '#0c1929',
    gridColor: '#1a3a5c',
    boundaryColor: '#00d4aa',
    pattern: 'waves',
  },
  minimal: {
    id: 'minimal',
    name: 'Minimal',
    bgColor: '#1a1a1a',
    gridColor: '#333333',
    boundaryColor: '#ffffff',
    pattern: 'none',
  },
  matrix: {
    id: 'matrix',
    name: 'Matrix',
    bgColor: '#000800',
    gridColor: '#003300',
    boundaryColor: '#00ff00',
    pattern: 'lines',
  },
}

// Player Skins
export const PLAYER_SKINS: Record<string, PlayerSkin> = {
  classic: {
    id: 'classic',
    name: 'Klassisch',
    colors: { primary: '#00ffff', secondary: '#00d4d4', shadow: '#008b8b', eye: '#000' },
    pattern: 'stripes',
  },
  gold: {
    id: 'gold',
    name: 'Gold',
    colors: { primary: '#ffd700', secondary: '#ffaa00', shadow: '#b8860b', eye: '#000' },
    pattern: 'stripes',
  },
  neonPink: {
    id: 'neonPink',
    name: 'Neon Pink',
    colors: { primary: '#ff1493', secondary: '#ff69b4', shadow: '#c71585', eye: '#000' },
    pattern: 'gradient',
  },
  emerald: {
    id: 'emerald',
    name: 'Smaragd',
    colors: { primary: '#50c878', secondary: '#2e8b57', shadow: '#1a5235', eye: '#000' },
    pattern: 'stripes',
  },
  fire: {
    id: 'fire',
    name: 'Feuer',
    colors: { primary: '#ff4500', secondary: '#ff6347', shadow: '#cc3700', eye: '#000' },
    pattern: 'gradient',
  },
  ice: {
    id: 'ice',
    name: 'Eis',
    colors: { primary: '#87ceeb', secondary: '#add8e6', shadow: '#4682b4', eye: '#000' },
    pattern: 'dots',
  },
  galaxy: {
    id: 'galaxy',
    name: 'Galaxie',
    colors: { primary: '#9400d3', secondary: '#4b0082', shadow: '#2e0854', eye: '#fff' },
    pattern: 'gradient',
  },
  zebra: {
    id: 'zebra',
    name: 'Zebra',
    colors: { primary: '#ffffff', secondary: '#000000', shadow: '#333333', eye: '#ff0000' },
    pattern: 'stripes',
  },
}

// UI Update rate
export const UI_UPDATE_RATE = 100 // ms

// Particles
export const MAX_PARTICLES = 300
export const PARTICLE_LIFE = 1 // seconds

// AI Names
export const AI_NAMES = [
  'Slither', 'Viper', 'Python', 'Cobra', 'Mamba',
  'Anaconda', 'Boa', 'Rattler', 'Serpent', 'Noodle',
  'Slinky', 'Wiggles', 'Scales', 'Hiss', 'Fangs',
  'Coil', 'Twist', 'Spiral', 'Zigzag', 'Curly',
]
