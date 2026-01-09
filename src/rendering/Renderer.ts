import type { Collectible, Particle, Bounds, BackgroundPreset, PlayerSkin } from '../types'
import { Snake } from '../game/entities'
import { Camera } from './Camera'
import { pointInBounds } from '../utils/math'
import {
  ARENA_WIDTH,
  ARENA_HEIGHT,
  GRID_SIZE,
  BOUNDARY_WARNING_ZONE,
  POWER_PELLET_COLOR,
  BACKGROUND_PRESETS,
  PLAYER_SKINS,
} from '../constants'

export class Renderer {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private camera: Camera
  private time: number = 0
  private backgroundPreset: BackgroundPreset = BACKGROUND_PRESETS.dark
  private playerSkin: PlayerSkin = PLAYER_SKINS.classic

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')!
    this.camera = new Camera()
  }

  setBackgroundPreset(presetId: string): void {
    this.backgroundPreset = BACKGROUND_PRESETS[presetId] || BACKGROUND_PRESETS.dark
  }

  setPlayerSkin(skinId: string): void {
    this.playerSkin = PLAYER_SKINS[skinId] || PLAYER_SKINS.classic
  }

  getBackgroundPreset(): BackgroundPreset {
    return this.backgroundPreset
  }

  getPlayerSkin(): PlayerSkin {
    return this.playerSkin
  }

  resize(width: number, height: number): void {
    this.canvas.width = width
    this.canvas.height = height
    this.camera.setViewport(width, height)
  }

  getCamera(): Camera {
    return this.camera
  }

  render(
    snakes: Snake[],
    collectibles: Collectible[],
    particles: Particle[],
    playerSnake: Snake | null,
    deltaTime: number
  ): void {
    this.time += deltaTime

    // Update camera
    if (playerSnake && playerSnake.isAlive) {
      this.camera.follow(playerSnake.getHead(), deltaTime)
      this.camera.adjustZoom(playerSnake.length)
    }

    // Clear canvas with preset background color
    this.ctx.fillStyle = this.backgroundPreset.bgColor
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height)

    // Apply camera transform
    this.ctx.save()
    this.camera.applyTransform(this.ctx)

    const visibleBounds = this.camera.getVisibleBounds()

    // Render layers
    this.renderBackground(visibleBounds)
    this.renderBoundary()
    this.renderCollectibles(collectibles, visibleBounds)
    this.renderParticles(particles, visibleBounds)
    this.renderSnakes(snakes, visibleBounds)

    this.ctx.restore()
  }

  private renderBackground(visibleBounds: Bounds): void {
    const pattern = this.backgroundPreset.pattern
    const gridColor = this.backgroundPreset.gridColor

    if (pattern === 'none') return

    const startX = Math.floor(visibleBounds.minX / GRID_SIZE) * GRID_SIZE
    const endX = Math.ceil(visibleBounds.maxX / GRID_SIZE) * GRID_SIZE
    const startY = Math.floor(visibleBounds.minY / GRID_SIZE) * GRID_SIZE
    const endY = Math.ceil(visibleBounds.maxY / GRID_SIZE) * GRID_SIZE

    switch (pattern) {
      case 'grid':
        this.renderGridPattern(gridColor, startX, endX, startY, endY)
        break
      case 'dots':
        this.renderDotsPattern(gridColor, startX, endX, startY, endY)
        break
      case 'lines':
        this.renderLinesPattern(gridColor, startX, endX, startY, endY)
        break
      case 'waves':
        this.renderWavesPattern(gridColor, startX, endX, startY, endY)
        break
    }
  }

  private renderGridPattern(color: string, startX: number, endX: number, startY: number, endY: number): void {
    this.ctx.strokeStyle = color
    this.ctx.lineWidth = 1
    this.ctx.beginPath()

    // Vertical lines
    for (let x = startX; x <= endX; x += GRID_SIZE) {
      if (x >= 0 && x <= ARENA_WIDTH) {
        this.ctx.moveTo(x, Math.max(0, startY))
        this.ctx.lineTo(x, Math.min(ARENA_HEIGHT, endY))
      }
    }

    // Horizontal lines
    for (let y = startY; y <= endY; y += GRID_SIZE) {
      if (y >= 0 && y <= ARENA_HEIGHT) {
        this.ctx.moveTo(Math.max(0, startX), y)
        this.ctx.lineTo(Math.min(ARENA_WIDTH, endX), y)
      }
    }

    this.ctx.stroke()
  }

  private renderDotsPattern(color: string, startX: number, endX: number, startY: number, endY: number): void {
    this.ctx.fillStyle = color
    const dotRadius = 2

    for (let x = startX; x <= endX; x += GRID_SIZE) {
      for (let y = startY; y <= endY; y += GRID_SIZE) {
        if (x >= 0 && x <= ARENA_WIDTH && y >= 0 && y <= ARENA_HEIGHT) {
          this.ctx.beginPath()
          this.ctx.arc(x, y, dotRadius, 0, Math.PI * 2)
          this.ctx.fill()
        }
      }
    }
  }

  private renderLinesPattern(color: string, startX: number, endX: number, startY: number, endY: number): void {
    this.ctx.strokeStyle = color
    this.ctx.lineWidth = 1
    this.ctx.beginPath()

    // Only vertical lines for matrix-style effect
    for (let x = startX; x <= endX; x += GRID_SIZE) {
      if (x >= 0 && x <= ARENA_WIDTH) {
        this.ctx.moveTo(x, Math.max(0, startY))
        this.ctx.lineTo(x, Math.min(ARENA_HEIGHT, endY))
      }
    }

    this.ctx.stroke()
  }

  private renderWavesPattern(color: string, startX: number, endX: number, startY: number, endY: number): void {
    this.ctx.strokeStyle = color
    this.ctx.lineWidth = 1

    const waveHeight = 10
    const waveLength = GRID_SIZE

    // Horizontal wave lines
    for (let y = startY; y <= endY; y += GRID_SIZE) {
      if (y >= 0 && y <= ARENA_HEIGHT) {
        this.ctx.beginPath()
        for (let x = Math.max(0, startX); x <= Math.min(ARENA_WIDTH, endX); x += 5) {
          const waveY = y + Math.sin((x + this.time * 20) / waveLength * Math.PI * 2) * waveHeight
          if (x === Math.max(0, startX)) {
            this.ctx.moveTo(x, waveY)
          } else {
            this.ctx.lineTo(x, waveY)
          }
        }
        this.ctx.stroke()
      }
    }
  }

  private hexToRgb(hex: string): { r: number; g: number; b: number } {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
    return result
      ? { r: parseInt(result[1], 16), g: parseInt(result[2], 16), b: parseInt(result[3], 16) }
      : { r: 255, g: 71, b: 87 }
  }

  private renderBoundary(): void {
    const boundaryColor = this.backgroundPreset.boundaryColor
    const rgb = this.hexToRgb(boundaryColor)

    // Warning zone gradient
    const gradient = this.ctx.createLinearGradient(0, 0, BOUNDARY_WARNING_ZONE, 0)
    gradient.addColorStop(0, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.3)`)
    gradient.addColorStop(1, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0)`)

    // Left boundary
    this.ctx.fillStyle = gradient
    this.ctx.fillRect(0, 0, BOUNDARY_WARNING_ZONE, ARENA_HEIGHT)

    // Right boundary
    this.ctx.save()
    this.ctx.translate(ARENA_WIDTH, 0)
    this.ctx.scale(-1, 1)
    this.ctx.fillRect(0, 0, BOUNDARY_WARNING_ZONE, ARENA_HEIGHT)
    this.ctx.restore()

    // Top boundary
    const gradientV = this.ctx.createLinearGradient(0, 0, 0, BOUNDARY_WARNING_ZONE)
    gradientV.addColorStop(0, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.3)`)
    gradientV.addColorStop(1, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0)`)
    this.ctx.fillStyle = gradientV
    this.ctx.fillRect(0, 0, ARENA_WIDTH, BOUNDARY_WARNING_ZONE)

    // Bottom boundary
    this.ctx.save()
    this.ctx.translate(0, ARENA_HEIGHT)
    this.ctx.scale(1, -1)
    this.ctx.fillRect(0, 0, ARENA_WIDTH, BOUNDARY_WARNING_ZONE)
    this.ctx.restore()

    // Border line
    this.ctx.strokeStyle = boundaryColor
    this.ctx.lineWidth = 3
    this.ctx.strokeRect(0, 0, ARENA_WIDTH, ARENA_HEIGHT)
  }

  private renderCollectibles(collectibles: Collectible[], visibleBounds: Bounds): void {
    for (const collectible of collectibles) {
      if (!pointInBounds(collectible.position, visibleBounds)) continue

      const { x, y } = collectible.position
      const radius = collectible.radius

      if (collectible.type === 'powerPellet') {
        // Glowing power pellet
        const glowSize = radius * (1.5 + Math.sin(this.time * 5) * 0.3)

        // Outer glow
        const gradient = this.ctx.createRadialGradient(x, y, 0, x, y, glowSize)
        gradient.addColorStop(0, 'rgba(255, 215, 0, 0.8)')
        gradient.addColorStop(0.5, 'rgba(255, 215, 0, 0.3)')
        gradient.addColorStop(1, 'rgba(255, 215, 0, 0)')

        this.ctx.fillStyle = gradient
        this.ctx.beginPath()
        this.ctx.arc(x, y, glowSize, 0, Math.PI * 2)
        this.ctx.fill()

        // Core
        this.ctx.fillStyle = POWER_PELLET_COLOR
        this.ctx.beginPath()
        this.ctx.arc(x, y, radius, 0, Math.PI * 2)
        this.ctx.fill()

        // Shine
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.6)'
        this.ctx.beginPath()
        this.ctx.arc(x - radius * 0.3, y - radius * 0.3, radius * 0.3, 0, Math.PI * 2)
        this.ctx.fill()
      } else {
        // Regular food or remains
        this.ctx.fillStyle = collectible.color
        this.ctx.beginPath()
        this.ctx.arc(x, y, radius, 0, Math.PI * 2)
        this.ctx.fill()

        // Subtle shine
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)'
        this.ctx.beginPath()
        this.ctx.arc(x - radius * 0.25, y - radius * 0.25, radius * 0.35, 0, Math.PI * 2)
        this.ctx.fill()
      }
    }
  }

  private renderParticles(particles: Particle[], visibleBounds: Bounds): void {
    for (const particle of particles) {
      if (!pointInBounds(particle.position, visibleBounds)) continue

      const alpha = particle.life / particle.maxLife
      const size = particle.size * alpha

      this.ctx.globalAlpha = alpha
      this.ctx.fillStyle = particle.color
      this.ctx.beginPath()
      this.ctx.arc(particle.position.x, particle.position.y, size, 0, Math.PI * 2)
      this.ctx.fill()
    }
    this.ctx.globalAlpha = 1
  }

  private renderSnakes(snakes: Snake[], visibleBounds: Bounds): void {
    // Sort snakes so player is rendered last (on top)
    const sortedSnakes = [...snakes].sort((a, b) => {
      if (a.isPlayer) return 1
      if (b.isPlayer) return -1
      return 0
    })

    for (const snake of sortedSnakes) {
      if (!snake.isAlive) continue
      this.renderSnake(snake, visibleBounds)
    }
  }

  private renderSnake(snake: Snake, visibleBounds: Bounds): void {
    const segments = snake.segments
    if (segments.length === 0) return

    // Check if any part is visible
    const head = snake.getHead()
    if (!this.camera.isVisible(head, 100)) return

    // Get pattern for player snake
    const pattern = snake.isPlayer ? this.playerSkin.pattern : 'stripes'
    const colors = snake.isPlayer ? this.playerSkin.colors : snake.color

    // Draw body segments from tail to head
    for (let i = segments.length - 1; i >= 1; i--) {
      const segment = segments[i]
      if (!pointInBounds(segment.position, visibleBounds)) continue

      // Calculate fill color based on pattern
      let fillColor: string
      const progress = i / segments.length // 0 = head, 1 = tail

      switch (pattern) {
        case 'stripes':
          fillColor = i % 2 === 0 ? colors.primary : colors.secondary
          break
        case 'gradient':
          fillColor = this.interpolateColor(colors.primary, colors.secondary, progress)
          break
        case 'dots':
          fillColor = colors.primary
          break
        case 'solid':
          fillColor = colors.primary
          break
        default:
          fillColor = colors.primary
      }

      this.ctx.fillStyle = fillColor
      this.ctx.beginPath()
      this.ctx.arc(segment.position.x, segment.position.y, segment.radius, 0, Math.PI * 2)
      this.ctx.fill()

      // Subtle shadow/outline
      this.ctx.strokeStyle = colors.shadow
      this.ctx.lineWidth = 1.5
      this.ctx.stroke()

      // Add dots pattern overlay
      if (pattern === 'dots' && i % 3 === 0) {
        this.ctx.fillStyle = colors.secondary
        this.ctx.beginPath()
        this.ctx.arc(segment.position.x, segment.position.y, segment.radius * 0.4, 0, Math.PI * 2)
        this.ctx.fill()
      }
    }

    // Draw head
    this.renderSnakeHead(snake)
  }

  private interpolateColor(color1: string, color2: string, factor: number): string {
    const rgb1 = this.hexToRgb(color1)
    const rgb2 = this.hexToRgb(color2)

    const r = Math.round(rgb1.r + (rgb2.r - rgb1.r) * factor)
    const g = Math.round(rgb1.g + (rgb2.g - rgb1.g) * factor)
    const b = Math.round(rgb1.b + (rgb2.b - rgb1.b) * factor)

    return `rgb(${r}, ${g}, ${b})`
  }

  private renderSnakeHead(snake: Snake): void {
    const head = snake.getHead()
    const radius = snake.getHeadRadius()
    const dir = snake.direction
    const angle = Math.atan2(dir.y, dir.x)

    // Use skin colors for player
    const colors = snake.isPlayer ? this.playerSkin.colors : snake.color

    // Head circle
    this.ctx.fillStyle = colors.primary
    this.ctx.beginPath()
    this.ctx.arc(head.x, head.y, radius, 0, Math.PI * 2)
    this.ctx.fill()

    this.ctx.strokeStyle = colors.shadow
    this.ctx.lineWidth = 2
    this.ctx.stroke()

    // Eyes
    const eyeOffset = radius * 0.5
    const eyeRadius = radius * 0.35
    const pupilRadius = eyeRadius * 0.5

    const leftEyeAngle = angle - 0.5
    const rightEyeAngle = angle + 0.5

    const leftEye = {
      x: head.x + Math.cos(leftEyeAngle) * eyeOffset,
      y: head.y + Math.sin(leftEyeAngle) * eyeOffset,
    }
    const rightEye = {
      x: head.x + Math.cos(rightEyeAngle) * eyeOffset,
      y: head.y + Math.sin(rightEyeAngle) * eyeOffset,
    }

    // Eye whites
    this.ctx.fillStyle = '#FFFFFF'
    this.ctx.beginPath()
    this.ctx.arc(leftEye.x, leftEye.y, eyeRadius, 0, Math.PI * 2)
    this.ctx.fill()
    this.ctx.beginPath()
    this.ctx.arc(rightEye.x, rightEye.y, eyeRadius, 0, Math.PI * 2)
    this.ctx.fill()

    // Pupils (looking in movement direction)
    const pupilOffset = eyeRadius * 0.25
    this.ctx.fillStyle = '#000000'
    this.ctx.beginPath()
    this.ctx.arc(
      leftEye.x + Math.cos(angle) * pupilOffset,
      leftEye.y + Math.sin(angle) * pupilOffset,
      pupilRadius,
      0,
      Math.PI * 2
    )
    this.ctx.fill()
    this.ctx.beginPath()
    this.ctx.arc(
      rightEye.x + Math.cos(angle) * pupilOffset,
      rightEye.y + Math.sin(angle) * pupilOffset,
      pupilRadius,
      0,
      Math.PI * 2
    )
    this.ctx.fill()

    // Eye shine
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.6)'
    this.ctx.beginPath()
    this.ctx.arc(leftEye.x - eyeRadius * 0.2, leftEye.y - eyeRadius * 0.2, eyeRadius * 0.25, 0, Math.PI * 2)
    this.ctx.fill()
    this.ctx.beginPath()
    this.ctx.arc(rightEye.x - eyeRadius * 0.2, rightEye.y - eyeRadius * 0.2, eyeRadius * 0.25, 0, Math.PI * 2)
    this.ctx.fill()

    // Player indicator
    if (snake.isPlayer) {
      this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)'
      this.ctx.lineWidth = 2
      this.ctx.setLineDash([5, 5])
      this.ctx.beginPath()
      this.ctx.arc(head.x, head.y, radius + 5, 0, Math.PI * 2)
      this.ctx.stroke()
      this.ctx.setLineDash([])
    }
  }
}
