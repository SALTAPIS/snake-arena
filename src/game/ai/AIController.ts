import type { Vector2, Collectible, AIDifficulty } from '../../types'
import { Snake } from '../entities/Snake'
import {
  distance,
  normalize,
  subtract,
  add,
  multiply,
  randomDirection,
} from '../../utils/math'
import { AI_VISION_RANGE, ARENA_WIDTH, ARENA_HEIGHT } from '../../constants'

interface AIState {
  currentBehavior: 'seek-food' | 'hunt' | 'avoid' | 'wander'
  target: Vector2 | null
  behaviorTimer: number
}

const aiStates = new Map<string, AIState>()

function getOrCreateState(snakeId: string): AIState {
  if (!aiStates.has(snakeId)) {
    aiStates.set(snakeId, {
      currentBehavior: 'seek-food',
      target: null,
      behaviorTimer: 0,
    })
  }
  return aiStates.get(snakeId)!
}

export function updateAI(
  snake: Snake,
  allSnakes: Snake[],
  collectibles: Collectible[],
  difficulty: AIDifficulty,
  deltaTime: number
): void {
  if (!snake.isAlive) return

  const state = getOrCreateState(snake.id)
  state.behaviorTimer -= deltaTime

  const head = snake.getHead()
  const visionRange = getVisionRange(difficulty)

  // Find threats (larger snakes nearby)
  const threats = findThreats(snake, allSnakes, visionRange)

  // Find prey (smaller snakes nearby)
  const prey = findPrey(snake, allSnakes, visionRange)

  // Find nearby food
  const nearbyFood = findNearbyFood(head, collectibles, visionRange)

  // Select behavior based on situation
  if (threats.length > 0 && shouldAvoid(difficulty)) {
    state.currentBehavior = 'avoid'
    state.target = calculateAvoidanceTarget(head, threats)
  } else if (prey.length > 0 && shouldHunt(snake, prey[0], difficulty)) {
    state.currentBehavior = 'hunt'
    state.target = prey[0].getHead()
  } else if (nearbyFood.length > 0) {
    state.currentBehavior = 'seek-food'
    state.target = nearbyFood[0].position
  } else if (state.behaviorTimer <= 0 || !state.target) {
    state.currentBehavior = 'wander'
    state.target = getWanderTarget(head)
    state.behaviorTimer = 2 + Math.random() * 3
  }

  // Apply behavior
  if (state.target) {
    // Add some randomness based on difficulty
    const jitter = getJitter(difficulty)
    const jitteredTarget = addJitter(state.target, jitter)
    snake.setTargetPosition(jitteredTarget)
  }

  // Check if reached target
  if (state.target && distance(head, state.target) < 30) {
    state.target = null
    state.behaviorTimer = 0
  }

  // Avoid boundaries
  avoidBoundaries(snake, head)
}

function getVisionRange(difficulty: AIDifficulty): number {
  switch (difficulty) {
    case 'easy': return AI_VISION_RANGE * 0.7
    case 'medium': return AI_VISION_RANGE
    case 'hard': return AI_VISION_RANGE * 1.3
  }
}

function getJitter(difficulty: AIDifficulty): number {
  switch (difficulty) {
    case 'easy': return 50
    case 'medium': return 20
    case 'hard': return 5
  }
}

function shouldAvoid(difficulty: AIDifficulty): boolean {
  switch (difficulty) {
    case 'easy': return Math.random() < 0.5
    case 'medium': return Math.random() < 0.8
    case 'hard': return true
  }
}

function shouldHunt(snake: Snake, prey: Snake, difficulty: AIDifficulty): boolean {
  const sizeAdvantage = snake.length / prey.length
  switch (difficulty) {
    case 'easy': return sizeAdvantage > 2 && Math.random() < 0.3
    case 'medium': return sizeAdvantage > 1.5 && Math.random() < 0.5
    case 'hard': return sizeAdvantage > 1.2 && Math.random() < 0.7
  }
}

function findThreats(snake: Snake, allSnakes: Snake[], range: number): Snake[] {
  const head = snake.getHead()
  return allSnakes
    .filter(other =>
      other.id !== snake.id &&
      other.isAlive &&
      other.length > snake.length * 1.1 &&
      distance(head, other.getHead()) < range
    )
    .sort((a, b) => distance(head, a.getHead()) - distance(head, b.getHead()))
}

function findPrey(snake: Snake, allSnakes: Snake[], range: number): Snake[] {
  const head = snake.getHead()
  return allSnakes
    .filter(other =>
      other.id !== snake.id &&
      other.isAlive &&
      other.length < snake.length * 0.8 &&
      distance(head, other.getHead()) < range
    )
    .sort((a, b) => distance(head, a.getHead()) - distance(head, b.getHead()))
}

function findNearbyFood(head: Vector2, collectibles: Collectible[], range: number): Collectible[] {
  return collectibles
    .filter(c => distance(head, c.position) < range)
    .sort((a, b) => {
      // Prioritize higher value food
      const distA = distance(head, a.position) / (a.value + 1)
      const distB = distance(head, b.position) / (b.value + 1)
      return distA - distB
    })
}

function calculateAvoidanceTarget(head: Vector2, threats: Snake[]): Vector2 {
  // Calculate average threat direction and move away
  let avoidDir = { x: 0, y: 0 }

  for (const threat of threats) {
    const threatDir = subtract(head, threat.getHead())
    const dist = distance(head, threat.getHead())
    const weight = 1 / (dist + 1)
    avoidDir = add(avoidDir, multiply(normalize(threatDir), weight))
  }

  avoidDir = normalize(avoidDir)
  return add(head, multiply(avoidDir, 200))
}

function getWanderTarget(head: Vector2): Vector2 {
  const dir = randomDirection()
  const dist = 100 + Math.random() * 200
  let target = add(head, multiply(dir, dist))

  // Keep within bounds
  target.x = Math.max(100, Math.min(ARENA_WIDTH - 100, target.x))
  target.y = Math.max(100, Math.min(ARENA_HEIGHT - 100, target.y))

  return target
}

function addJitter(target: Vector2, amount: number): Vector2 {
  return {
    x: target.x + (Math.random() - 0.5) * amount * 2,
    y: target.y + (Math.random() - 0.5) * amount * 2,
  }
}

function avoidBoundaries(snake: Snake, head: Vector2): void {
  const margin = 150
  let adjustment = { x: 0, y: 0 }

  if (head.x < margin) adjustment.x = 1
  if (head.x > ARENA_WIDTH - margin) adjustment.x = -1
  if (head.y < margin) adjustment.y = 1
  if (head.y > ARENA_HEIGHT - margin) adjustment.y = -1

  if (adjustment.x !== 0 || adjustment.y !== 0) {
    const currentDir = snake.direction
    const boundaryDir = normalize(adjustment)
    const blended = normalize(add(currentDir, multiply(boundaryDir, 2)))
    snake.setTargetDirection(blended)
  }
}

export function cleanupAIState(snakeId: string): void {
  aiStates.delete(snakeId)
}
