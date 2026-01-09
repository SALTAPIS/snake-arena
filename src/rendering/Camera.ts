import type { Vector2, Bounds, CameraState } from '../types'
import { lerp, clamp } from '../utils/math'
import {
  CAMERA_LERP_SPEED,
  CAMERA_MIN_ZOOM,
  CAMERA_MAX_ZOOM,
  CAMERA_ZOOM_THRESHOLD,
} from '../constants'

export class Camera implements CameraState {
  position: Vector2 = { x: 0, y: 0 }
  zoom: number = CAMERA_MAX_ZOOM
  targetZoom: number = CAMERA_MAX_ZOOM
  private viewportWidth: number = 0
  private viewportHeight: number = 0

  setViewport(width: number, height: number): void {
    this.viewportWidth = width
    this.viewportHeight = height
  }

  follow(target: Vector2, deltaTime: number): void {
    const lerpFactor = 1 - Math.exp(-CAMERA_LERP_SPEED * deltaTime)
    this.position.x = lerp(this.position.x, target.x, lerpFactor)
    this.position.y = lerp(this.position.y, target.y, lerpFactor)
  }

  adjustZoom(snakeLength: number): void {
    // Zoom out as snake grows
    if (snakeLength > CAMERA_ZOOM_THRESHOLD) {
      const excess = snakeLength - CAMERA_ZOOM_THRESHOLD
      const zoomReduction = excess * 0.002
      this.targetZoom = clamp(CAMERA_MAX_ZOOM - zoomReduction, CAMERA_MIN_ZOOM, CAMERA_MAX_ZOOM)
    } else {
      this.targetZoom = CAMERA_MAX_ZOOM
    }

    // Smooth zoom transition
    this.zoom = lerp(this.zoom, this.targetZoom, 0.05)
  }

  applyTransform(ctx: CanvasRenderingContext2D): void {
    const centerX = this.viewportWidth / 2
    const centerY = this.viewportHeight / 2

    ctx.translate(centerX, centerY)
    ctx.scale(this.zoom, this.zoom)
    ctx.translate(-this.position.x, -this.position.y)
  }

  screenToWorld(screenPos: Vector2): Vector2 {
    const centerX = this.viewportWidth / 2
    const centerY = this.viewportHeight / 2

    return {
      x: (screenPos.x - centerX) / this.zoom + this.position.x,
      y: (screenPos.y - centerY) / this.zoom + this.position.y,
    }
  }

  worldToScreen(worldPos: Vector2): Vector2 {
    const centerX = this.viewportWidth / 2
    const centerY = this.viewportHeight / 2

    return {
      x: (worldPos.x - this.position.x) * this.zoom + centerX,
      y: (worldPos.y - this.position.y) * this.zoom + centerY,
    }
  }

  getVisibleBounds(): Bounds {
    const halfWidth = (this.viewportWidth / 2) / this.zoom
    const halfHeight = (this.viewportHeight / 2) / this.zoom

    return {
      minX: this.position.x - halfWidth - 100,
      minY: this.position.y - halfHeight - 100,
      maxX: this.position.x + halfWidth + 100,
      maxY: this.position.y + halfHeight + 100,
    }
  }

  isVisible(pos: Vector2, radius: number = 0): boolean {
    const bounds = this.getVisibleBounds()
    return (
      pos.x + radius >= bounds.minX &&
      pos.x - radius <= bounds.maxX &&
      pos.y + radius >= bounds.minY &&
      pos.y - radius <= bounds.maxY
    )
  }
}
