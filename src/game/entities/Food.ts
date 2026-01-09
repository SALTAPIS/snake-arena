import { v4 as uuidv4 } from 'uuid'
import type { Vector2, Collectible, CollectibleType } from '../../types'
import { randomElement } from '../../utils/math'
import {
  FOOD_RADIUS,
  FOOD_VALUE,
  POWER_PELLET_RADIUS,
  POWER_PELLET_VALUE,
  FOOD_COLORS,
  POWER_PELLET_COLOR,
} from '../../constants'

export function createFood(position: Vector2): Collectible {
  return {
    id: uuidv4(),
    position: { ...position },
    type: 'food',
    value: FOOD_VALUE,
    radius: FOOD_RADIUS,
    color: randomElement(FOOD_COLORS),
  }
}

export function createPowerPellet(position: Vector2): Collectible {
  return {
    id: uuidv4(),
    position: { ...position },
    type: 'powerPellet',
    value: POWER_PELLET_VALUE,
    radius: POWER_PELLET_RADIUS,
    color: POWER_PELLET_COLOR,
  }
}

export function createRemains(position: Vector2, value: number, color: string): Collectible {
  return {
    id: uuidv4(),
    position: { ...position },
    type: 'remains',
    value: Math.max(1, Math.floor(value)),
    radius: FOOD_RADIUS + 2,
    color,
  }
}

export function isCollectible(type: CollectibleType): boolean {
  return type === 'food' || type === 'powerPellet' || type === 'remains'
}
