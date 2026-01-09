import type { Vector2, Bounds } from '../types'

// Vector operations
export function add(a: Vector2, b: Vector2): Vector2 {
  return { x: a.x + b.x, y: a.y + b.y }
}

export function subtract(a: Vector2, b: Vector2): Vector2 {
  return { x: a.x - b.x, y: a.y - b.y }
}

export function multiply(v: Vector2, scalar: number): Vector2 {
  return { x: v.x * scalar, y: v.y * scalar }
}

export function divide(v: Vector2, scalar: number): Vector2 {
  if (scalar === 0) return { x: 0, y: 0 }
  return { x: v.x / scalar, y: v.y / scalar }
}

export function magnitude(v: Vector2): number {
  return Math.sqrt(v.x * v.x + v.y * v.y)
}

export function normalize(v: Vector2): Vector2 {
  const mag = magnitude(v)
  if (mag === 0) return { x: 1, y: 0 }
  return divide(v, mag)
}

export function distance(a: Vector2, b: Vector2): number {
  return magnitude(subtract(a, b))
}

export function distanceSquared(a: Vector2, b: Vector2): number {
  const dx = a.x - b.x
  const dy = a.y - b.y
  return dx * dx + dy * dy
}

export function dot(a: Vector2, b: Vector2): number {
  return a.x * b.x + a.y * b.y
}

export function angle(v: Vector2): number {
  return Math.atan2(v.y, v.x)
}

export function fromAngle(angle: number): Vector2 {
  return { x: Math.cos(angle), y: Math.sin(angle) }
}

export function rotate(v: Vector2, angle: number): Vector2 {
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  return {
    x: v.x * cos - v.y * sin,
    y: v.x * sin + v.y * cos,
  }
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

export function lerpVector(a: Vector2, b: Vector2, t: number): Vector2 {
  return {
    x: lerp(a.x, b.x, t),
    y: lerp(a.y, b.y, t),
  }
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

export function clampVector(v: Vector2, bounds: Bounds): Vector2 {
  return {
    x: clamp(v.x, bounds.minX, bounds.maxX),
    y: clamp(v.y, bounds.minY, bounds.maxY),
  }
}

// Angle utilities
export function angleDifference(from: number, to: number): number {
  let diff = to - from
  while (diff > Math.PI) diff -= Math.PI * 2
  while (diff < -Math.PI) diff += Math.PI * 2
  return diff
}

export function lerpAngle(from: number, to: number, t: number): number {
  const diff = angleDifference(from, to)
  return from + diff * t
}

// Collision detection
export function circleCollision(
  pos1: Vector2,
  radius1: number,
  pos2: Vector2,
  radius2: number
): boolean {
  const dist = distanceSquared(pos1, pos2)
  const radiiSum = radius1 + radius2
  return dist < radiiSum * radiiSum
}

export function pointInCircle(point: Vector2, center: Vector2, radius: number): boolean {
  return distanceSquared(point, center) < radius * radius
}

export function pointInBounds(point: Vector2, bounds: Bounds): boolean {
  return (
    point.x >= bounds.minX &&
    point.x <= bounds.maxX &&
    point.y >= bounds.minY &&
    point.y <= bounds.maxY
  )
}

// Random utilities
export function randomInRange(min: number, max: number): number {
  return Math.random() * (max - min) + min
}

export function randomInt(min: number, max: number): number {
  return Math.floor(randomInRange(min, max + 1))
}

export function randomVector(bounds: Bounds): Vector2 {
  return {
    x: randomInRange(bounds.minX, bounds.maxX),
    y: randomInRange(bounds.minY, bounds.maxY),
  }
}

export function randomDirection(): Vector2 {
  const angle = Math.random() * Math.PI * 2
  return fromAngle(angle)
}

export function randomElement<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)]
}

// Shuffle array (Fisher-Yates)
export function shuffle<T>(array: T[]): T[] {
  const result = [...array]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}
