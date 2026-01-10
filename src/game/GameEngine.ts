import type { Vector2, Collectible, LeaderboardEntry, AIDifficulty, Particle } from '../types'
import { Snake, createFood, createPowerPellet, createRemains } from './entities'
import { updateAI, cleanupAIState } from './ai'
import {
  randomVector,
  randomElement,
  randomInt,
  circleCollision,
  distance,
} from '../utils/math'
import {
  ARENA_BOUNDS,
  ARENA_WIDTH,
  ARENA_HEIGHT,
  SNAKE_COLORS,
  PLAYER_COLOR,
  AI_NAMES,
  AI_COUNT_MIN,
  AI_COUNT_MAX,
  FOOD_COUNT_MAX,
  FOOD_SPAWN_RATE,
  POWER_PELLET_COUNT_MAX,
  POWER_PELLET_SPAWN_RATE,
  INITIAL_LENGTH,
  MAX_PARTICLES,
  PARTICLE_LIFE,
} from '../constants'
import { v4 as uuidv4 } from 'uuid'

export interface GameCallbacks {
  onScoreUpdate: (score: number) => void
  onLeaderboardUpdate: (entries: LeaderboardEntry[]) => void
  onPlayerDeath: (score: number) => void
  onEat: () => void
  onPowerUp: () => void
  onCollision: () => void
}

export class GameEngine {
  private player: Snake | null = null
  private aiSnakes: Snake[] = []
  private collectibles: Collectible[] = []
  private particles: Particle[] = []
  private aiDifficulties: Map<string, AIDifficulty> = new Map()

  private foodSpawnTimer = 0
  private powerPelletSpawnTimer = 0
  private lastLeaderboardUpdate = 0
  private isRunning = false

  private callbacks: GameCallbacks

  constructor(callbacks: GameCallbacks) {
    this.callbacks = callbacks
  }

  private playerName = 'You'

  init(): void {
    this.reset()
  }

  setPlayerName(name: string): void {
    this.playerName = name || 'You'
  }

  reset(): void {
    // Clear existing state
    this.aiSnakes.forEach(snake => cleanupAIState(snake.id))
    this.aiSnakes = []
    this.collectibles = []
    this.particles = []
    this.aiDifficulties.clear()

    // Create player at center with unique cyan color
    this.player = new Snake(
      { x: ARENA_WIDTH / 2, y: ARENA_HEIGHT / 2 },
      PLAYER_COLOR,
      this.playerName,
      INITIAL_LENGTH
    )
    this.player.isPlayer = true

    // Spawn initial AI snakes
    const aiCount = randomInt(AI_COUNT_MIN, AI_COUNT_MAX)
    for (let i = 0; i < aiCount; i++) {
      this.spawnAISnake()
    }

    // Spawn initial food
    for (let i = 0; i < FOOD_COUNT_MAX / 2; i++) {
      this.spawnFood()
    }

    // Spawn initial power pellets
    for (let i = 0; i < POWER_PELLET_COUNT_MAX / 2; i++) {
      this.spawnPowerPellet()
    }

    this.foodSpawnTimer = 0
    this.powerPelletSpawnTimer = 0
    this.isRunning = true
  }

  private spawnAISnake(): void {
    const usedNames = this.aiSnakes.map(s => s.name)
    const availableNames = AI_NAMES.filter(n => !usedNames.includes(n))
    const name = availableNames.length > 0 ? randomElement(availableNames) : `Snake${this.aiSnakes.length}`

    const position = this.getSpawnPosition()
    const color = randomElement(SNAKE_COLORS)
    const initialLength = randomInt(INITIAL_LENGTH, INITIAL_LENGTH + 5)

    const snake = new Snake(position, color, name, initialLength)
    this.aiSnakes.push(snake)

    // Assign random difficulty
    const difficulties: AIDifficulty[] = ['easy', 'easy', 'medium', 'medium', 'medium', 'hard']
    this.aiDifficulties.set(snake.id, randomElement(difficulties))
  }

  private getSpawnPosition(): Vector2 {
    const margin = 200
    let attempts = 0
    let position: Vector2

    do {
      position = randomVector({
        minX: margin,
        minY: margin,
        maxX: ARENA_WIDTH - margin,
        maxY: ARENA_HEIGHT - margin,
      })
      attempts++
    } while (this.isPositionOccupied(position, 100) && attempts < 50)

    return position
  }

  private isPositionOccupied(pos: Vector2, radius: number): boolean {
    // Check player
    if (this.player && distance(pos, this.player.getHead()) < radius) {
      return true
    }

    // Check AI snakes
    for (const snake of this.aiSnakes) {
      if (distance(pos, snake.getHead()) < radius) {
        return true
      }
    }

    return false
  }

  private spawnFood(): void {
    if (this.collectibles.filter(c => c.type === 'food').length >= FOOD_COUNT_MAX) return

    const position = randomVector({
      minX: 50,
      minY: 50,
      maxX: ARENA_WIDTH - 50,
      maxY: ARENA_HEIGHT - 50,
    })
    this.collectibles.push(createFood(position))
  }

  private spawnPowerPellet(): void {
    if (this.collectibles.filter(c => c.type === 'powerPellet').length >= POWER_PELLET_COUNT_MAX) return

    const position = randomVector({
      minX: 100,
      minY: 100,
      maxX: ARENA_WIDTH - 100,
      maxY: ARENA_HEIGHT - 100,
    })
    this.collectibles.push(createPowerPellet(position))
  }

  setPlayerTarget(worldPos: Vector2): void {
    if (this.player && this.player.isAlive) {
      this.player.setTargetPosition(worldPos)
    }
  }

  setPlayerDirection(direction: Vector2): void {
    if (this.player && this.player.isAlive) {
      this.player.setTargetDirection(direction)
    }
  }

  update(deltaTime: number): void {
    if (!this.isRunning || !this.player) return

    // Update player
    if (this.player.isAlive) {
      this.player.update(deltaTime, ARENA_BOUNDS)
    }

    // Update AI snakes
    const allSnakes = [this.player, ...this.aiSnakes].filter(s => s.isAlive)
    for (const snake of this.aiSnakes) {
      if (snake.isAlive) {
        const difficulty = this.aiDifficulties.get(snake.id) || 'medium'
        updateAI(snake, allSnakes, this.collectibles, difficulty, deltaTime)
        snake.update(deltaTime, ARENA_BOUNDS)
      }
    }

    // Check collisions
    this.checkCollisions()

    // Spawn food
    this.foodSpawnTimer += deltaTime * 1000
    if (this.foodSpawnTimer >= FOOD_SPAWN_RATE) {
      this.spawnFood()
      this.foodSpawnTimer = 0
    }

    // Spawn power pellets
    this.powerPelletSpawnTimer += deltaTime * 1000
    if (this.powerPelletSpawnTimer >= POWER_PELLET_SPAWN_RATE) {
      this.spawnPowerPellet()
      this.powerPelletSpawnTimer = 0
    }

    // Respawn dead AI snakes
    const aliveAI = this.aiSnakes.filter(s => s.isAlive)
    if (aliveAI.length < AI_COUNT_MIN) {
      this.spawnAISnake()
    }

    // Remove dead snakes
    this.aiSnakes = this.aiSnakes.filter(s => s.isAlive)

    // Update particles
    this.updateParticles(deltaTime)

    // Update leaderboard periodically
    this.lastLeaderboardUpdate += deltaTime * 1000
    if (this.lastLeaderboardUpdate >= 200) {
      this.updateLeaderboard()
      this.lastLeaderboardUpdate = 0
    }
  }

  private checkCollisions(): void {
    if (!this.player) return

    const allSnakes = [this.player, ...this.aiSnakes]

    // Check each snake
    for (const snake of allSnakes) {
      if (!snake.isAlive) continue

      // Self collision
      if (snake.checkSelfCollision()) {
        this.killSnake(snake)
        continue
      }

      // Snake vs snake collision
      for (const other of allSnakes) {
        if (snake.id === other.id || !other.isAlive) continue

        const collision = snake.checkCollisionWithSnake(other)

        if (collision === 'head') {
          // Head-to-head: both die, or bigger survives if significant size difference
          if (Math.abs(snake.length - other.length) < 3) {
            this.killSnake(snake)
            this.killSnake(other)
          } else if (snake.length > other.length) {
            this.killSnake(other)
            snake.grow(Math.floor(other.length / 3))
          } else {
            this.killSnake(snake)
            other.grow(Math.floor(snake.length / 3))
          }
        } else if (collision === 'body') {
          // Head hits body: head owner dies
          this.killSnake(snake)
          other.grow(Math.floor(snake.length / 4))
        }
      }

      // Collectible collision
      if (snake.isAlive) {
        const head = snake.getHead()
        const headRadius = snake.getHeadRadius()

        for (let i = this.collectibles.length - 1; i >= 0; i--) {
          const collectible = this.collectibles[i]

          if (circleCollision(head, headRadius, collectible.position, collectible.radius)) {
            snake.grow(collectible.value)
            this.spawnEatParticles(collectible.position, collectible.color)
            this.collectibles.splice(i, 1)

            if (snake.isPlayer) {
              this.callbacks.onScoreUpdate(snake.length)
              if (collectible.type === 'powerPellet') {
                this.callbacks.onPowerUp()
              } else {
                this.callbacks.onEat()
              }
            }
          }
        }
      }
    }
  }

  private killSnake(snake: Snake): void {
    if (!snake.isAlive) return

    snake.die()
    this.spawnDeathParticles(snake)
    this.spawnRemains(snake)

    if (snake.isPlayer) {
      // Don't play collision sound for player death - game over sound is played instead
      this.callbacks.onPlayerDeath(snake.length)
      this.isRunning = false
    }

    cleanupAIState(snake.id)
    this.aiDifficulties.delete(snake.id)
  }

  private spawnRemains(snake: Snake): void {
    const positions = snake.getRemainPositions()
    const valuePerRemain = Math.max(1, Math.floor(snake.length / positions.length))

    for (const pos of positions) {
      // Only spawn some remains to avoid clutter
      if (Math.random() < 0.5) {
        this.collectibles.push(createRemains(pos, valuePerRemain, snake.color.primary))
      }
    }
  }

  private spawnDeathParticles(snake: Snake): void {
    const head = snake.getHead()
    const count = Math.min(30, snake.length)

    for (let i = 0; i < count; i++) {
      this.particles.push({
        id: uuidv4(),
        position: { ...head },
        velocity: {
          x: (Math.random() - 0.5) * 200,
          y: (Math.random() - 0.5) * 200,
        },
        color: Math.random() < 0.5 ? snake.color.primary : snake.color.secondary,
        size: 4 + Math.random() * 6,
        life: PARTICLE_LIFE,
        maxLife: PARTICLE_LIFE,
      })
    }
  }

  private spawnEatParticles(position: Vector2, color: string): void {
    for (let i = 0; i < 5; i++) {
      this.particles.push({
        id: uuidv4(),
        position: { ...position },
        velocity: {
          x: (Math.random() - 0.5) * 100,
          y: (Math.random() - 0.5) * 100,
        },
        color,
        size: 3 + Math.random() * 3,
        life: PARTICLE_LIFE * 0.5,
        maxLife: PARTICLE_LIFE * 0.5,
      })
    }
  }

  private updateParticles(deltaTime: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const particle = this.particles[i]
      particle.life -= deltaTime
      particle.position.x += particle.velocity.x * deltaTime
      particle.position.y += particle.velocity.y * deltaTime
      particle.velocity.x *= 0.98
      particle.velocity.y *= 0.98

      if (particle.life <= 0) {
        this.particles.splice(i, 1)
      }
    }

    // Limit particles
    while (this.particles.length > MAX_PARTICLES) {
      this.particles.shift()
    }
  }

  private updateLeaderboard(): void {
    if (!this.player) return

    const allSnakes = [this.player, ...this.aiSnakes]
      .filter(s => s.isAlive)
      .sort((a, b) => b.length - a.length)
      .slice(0, 10)

    const entries: LeaderboardEntry[] = allSnakes.map(snake => ({
      id: snake.id,
      name: snake.name,
      length: snake.length,
      color: snake.color,
      isPlayer: snake.isPlayer,
    }))

    this.callbacks.onLeaderboardUpdate(entries)
  }

  // Getters for rendering
  getPlayer(): Snake | null {
    return this.player
  }

  getAISnakes(): Snake[] {
    return this.aiSnakes
  }

  getCollectibles(): Collectible[] {
    return this.collectibles
  }

  getParticles(): Particle[] {
    return this.particles
  }

  getAllSnakes(): Snake[] {
    if (!this.player) return this.aiSnakes
    return [this.player, ...this.aiSnakes]
  }

  isGameRunning(): boolean {
    return this.isRunning
  }

  pause(): void {
    this.isRunning = false
  }

  resume(): void {
    if (this.player?.isAlive) {
      this.isRunning = true
    }
  }
}
