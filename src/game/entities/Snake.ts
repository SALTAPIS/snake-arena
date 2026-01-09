import { v4 as uuidv4 } from 'uuid'
import type { Vector2, Segment, SnakeColor, ISnake, Bounds } from '../../types'
import {
  add,
  multiply,
  normalize,
  distance,
  angle,
  fromAngle,
  angleDifference,
  circleCollision,
  pointInBounds,
} from '../../utils/math'
import {
  BASE_SPEED,
  SEGMENT_SPACING,
  BASE_SEGMENT_RADIUS,
  HEAD_RADIUS_MULTIPLIER,
  TURN_SPEED,
  INITIAL_LENGTH,
} from '../../constants'

export class Snake implements ISnake {
  id: string
  segments: Segment[] = []
  direction: Vector2 = { x: 1, y: 0 }
  targetDirection: Vector2 = { x: 1, y: 0 }
  speed: number = BASE_SPEED
  length: number = INITIAL_LENGTH
  color: SnakeColor
  isAlive: boolean = true
  isPlayer: boolean = false
  name: string = ''

  private pendingGrowth: number = 0

  constructor(
    position: Vector2,
    color: SnakeColor,
    name: string = '',
    initialLength: number = INITIAL_LENGTH
  ) {
    this.id = uuidv4()
    this.color = color
    this.name = name
    this.length = initialLength

    // Create initial segments
    this.initializeSegments(position, initialLength)
  }

  private initializeSegments(headPosition: Vector2, count: number): void {
    // Head segment
    this.segments.push({
      position: { ...headPosition },
      radius: this.getHeadRadius(),
    })

    // Body segments behind the head
    for (let i = 1; i < count; i++) {
      const offset = multiply(this.direction, -SEGMENT_SPACING * i)
      this.segments.push({
        position: add(headPosition, offset),
        radius: this.getSegmentRadius(i),
      })
    }
  }

  getHead(): Vector2 {
    return this.segments[0].position
  }

  getHeadRadius(): number {
    const sizeBonus = Math.min(this.length / 100, 1) * 5
    return BASE_SEGMENT_RADIUS * HEAD_RADIUS_MULTIPLIER + sizeBonus
  }

  getSegmentRadius(index: number): number {
    // Segments get slightly smaller toward the tail
    const taperFactor = 1 - (index / this.segments.length) * 0.3
    const sizeBonus = Math.min(this.length / 100, 1) * 3
    return (BASE_SEGMENT_RADIUS + sizeBonus) * taperFactor
  }

  setTargetDirection(target: Vector2): void {
    this.targetDirection = normalize(target)
  }

  setTargetPosition(targetPos: Vector2): void {
    const head = this.getHead()
    const diff = { x: targetPos.x - head.x, y: targetPos.y - head.y }
    if (diff.x !== 0 || diff.y !== 0) {
      this.targetDirection = normalize(diff)
    }
  }

  update(deltaTime: number, bounds: Bounds): void {
    if (!this.isAlive) return

    // Smoothly rotate toward target direction
    const currentAngle = angle(this.direction)
    const targetAngle = angle(this.targetDirection)
    const angleDiff = angleDifference(currentAngle, targetAngle)

    const maxTurn = TURN_SPEED * deltaTime
    const turn = Math.max(-maxTurn, Math.min(maxTurn, angleDiff))
    const newAngle = currentAngle + turn
    this.direction = fromAngle(newAngle)

    // Move head
    const movement = multiply(this.direction, this.speed * deltaTime)
    const newHeadPos = add(this.getHead(), movement)

    // Clamp to bounds (soft boundary - slow down near edges)
    const clampedHead = this.applyBoundary(newHeadPos, bounds)
    this.segments[0].position = clampedHead
    this.segments[0].radius = this.getHeadRadius()

    // Move body segments to follow
    for (let i = 1; i < this.segments.length; i++) {
      const leader = this.segments[i - 1]
      const follower = this.segments[i]

      const dist = distance(leader.position, follower.position)
      if (dist > SEGMENT_SPACING) {
        const dir = normalize({
          x: leader.position.x - follower.position.x,
          y: leader.position.y - follower.position.y,
        })
        follower.position = add(
          leader.position,
          multiply(dir, -SEGMENT_SPACING)
        )
      }
      follower.radius = this.getSegmentRadius(i)
    }

    // Handle pending growth
    this.processGrowth()
  }

  private applyBoundary(pos: Vector2, bounds: Bounds): Vector2 {
    const margin = 50
    const innerBounds: Bounds = {
      minX: bounds.minX + margin,
      minY: bounds.minY + margin,
      maxX: bounds.maxX - margin,
      maxY: bounds.maxY - margin,
    }

    if (pointInBounds(pos, innerBounds)) {
      return pos
    }

    // Push back toward center when hitting boundary
    return {
      x: Math.max(bounds.minX + 10, Math.min(bounds.maxX - 10, pos.x)),
      y: Math.max(bounds.minY + 10, Math.min(bounds.maxY - 10, pos.y)),
    }
  }

  grow(amount: number): void {
    this.pendingGrowth += amount
    this.length += amount
  }

  private processGrowth(): void {
    while (this.pendingGrowth >= 1) {
      const lastSegment = this.segments[this.segments.length - 1]
      const secondLast = this.segments[this.segments.length - 2] || lastSegment

      const dir = normalize({
        x: lastSegment.position.x - secondLast.position.x,
        y: lastSegment.position.y - secondLast.position.y,
      })

      const newPos = add(lastSegment.position, multiply(dir, SEGMENT_SPACING))
      this.segments.push({
        position: newPos,
        radius: this.getSegmentRadius(this.segments.length),
      })

      this.pendingGrowth--
    }
  }

  checkSelfCollision(): boolean {
    if (this.segments.length < 5) return false

    const head = this.getHead()
    const headRadius = this.getHeadRadius()

    // Check collision with body segments (skip first few near head)
    for (let i = 4; i < this.segments.length; i++) {
      const segment = this.segments[i]
      if (circleCollision(head, headRadius * 0.8, segment.position, segment.radius * 0.8)) {
        return true
      }
    }

    return false
  }

  checkCollisionWithSnake(other: Snake): 'none' | 'head' | 'body' {
    if (!other.isAlive || other.id === this.id) return 'none'

    const myHead = this.getHead()
    const myHeadRadius = this.getHeadRadius()
    const otherHead = other.getHead()
    const otherHeadRadius = other.getHeadRadius()

    // Head-to-head collision
    if (circleCollision(myHead, myHeadRadius * 0.8, otherHead, otherHeadRadius * 0.8)) {
      return 'head'
    }

    // My head vs other's body
    for (let i = 1; i < other.segments.length; i++) {
      const segment = other.segments[i]
      if (circleCollision(myHead, myHeadRadius * 0.8, segment.position, segment.radius * 0.8)) {
        return 'body'
      }
    }

    return 'none'
  }

  die(): void {
    this.isAlive = false
  }

  // Get positions for spawning food remains
  getRemainPositions(): Vector2[] {
    return this.segments.map(s => ({ ...s.position }))
  }
}
