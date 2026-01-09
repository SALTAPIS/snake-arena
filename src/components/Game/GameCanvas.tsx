import { useEffect, useRef, useCallback } from 'react'
import { GameEngine } from '../../game'
import { Renderer } from '../../rendering'
import { AudioManager } from '../../audio'
import { useGameStore } from '../../store'
import type { Vector2 } from '../../types'
import './GameCanvas.css'

export function GameCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const engineRef = useRef<GameEngine | null>(null)
  const rendererRef = useRef<Renderer | null>(null)
  const animationRef = useRef<number>(0)
  const lastTimeRef = useRef<number>(0)
  const mousePositionRef = useRef<Vector2>({ x: 0, y: 0 })

  const { setStatus, setPlayerScore, setLeaderboard, controlScheme, gameOverSound } = useGameStore()

  // Initialize game
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    // Initialize audio with saved preferences
    AudioManager.init()
    AudioManager.setGameOverSound(gameOverSound)

    // Create renderer
    const renderer = new Renderer(canvas)
    rendererRef.current = renderer

    // Handle resize
    const handleResize = () => {
      renderer.resize(window.innerWidth, window.innerHeight)
    }
    handleResize()
    window.addEventListener('resize', handleResize)

    // Create game engine with callbacks
    const engine = new GameEngine({
      onScoreUpdate: (score) => {
        setPlayerScore(score)
      },
      onLeaderboardUpdate: (entries) => {
        setLeaderboard(entries)
      },
      onPlayerDeath: () => {
        AudioManager.playGameOver()
        AudioManager.stopMusic()
        setStatus('gameOver')
      },
      onEat: () => {
        AudioManager.playEat()
      },
      onPowerUp: () => {
        AudioManager.playPowerUp()
      },
      onCollision: () => {
        AudioManager.playCollision()
      },
    })

    engine.init()
    engineRef.current = engine

    // Start music
    AudioManager.startMusic()
    setStatus('playing')

    // Game loop
    const gameLoop = (currentTime: number) => {
      const deltaTime = Math.min((currentTime - lastTimeRef.current) / 1000, 0.1)
      lastTimeRef.current = currentTime

      if (engine.isGameRunning()) {
        // Update player input
        if (controlScheme === 'mouse') {
          const camera = renderer.getCamera()
          const worldPos = camera.screenToWorld(mousePositionRef.current)
          engine.setPlayerTarget(worldPos)
        }

        // Update game
        engine.update(deltaTime)
      }

      // Render
      renderer.render(
        engine.getAllSnakes(),
        engine.getCollectibles(),
        engine.getParticles(),
        engine.getPlayer(),
        deltaTime
      )

      animationRef.current = requestAnimationFrame(gameLoop)
    }

    animationRef.current = requestAnimationFrame(gameLoop)

    return () => {
      cancelAnimationFrame(animationRef.current)
      window.removeEventListener('resize', handleResize)
      AudioManager.stopMusic()
    }
  }, [setStatus, setPlayerScore, setLeaderboard])

  // Mouse input handler
  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    mousePositionRef.current = { x: e.clientX, y: e.clientY }
  }, [])

  // Keyboard input handler
  useEffect(() => {
    if (controlScheme !== 'keyboard') return

    const handleKeyDown = (e: KeyboardEvent) => {
      const engine = engineRef.current
      if (!engine) return

      let direction: Vector2 | null = null

      switch (e.key.toLowerCase()) {
        case 'w':
        case 'arrowup':
          direction = { x: 0, y: -1 }
          break
        case 's':
        case 'arrowdown':
          direction = { x: 0, y: 1 }
          break
        case 'a':
        case 'arrowleft':
          direction = { x: -1, y: 0 }
          break
        case 'd':
        case 'arrowright':
          direction = { x: 1, y: 0 }
          break
      }

      if (direction) {
        engine.setPlayerDirection(direction)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [controlScheme])

  // Restart game
  const restartGame = useCallback(() => {
    const engine = engineRef.current
    if (engine) {
      engine.reset()
      AudioManager.startMusic()
      setStatus('playing')
      setPlayerScore(3)
    }
  }, [setStatus, setPlayerScore])

  // Sync game over sound setting with AudioManager
  useEffect(() => {
    AudioManager.setGameOverSound(gameOverSound)
  }, [gameOverSound])

  // Expose restart function
  useEffect(() => {
    (window as any).restartGame = restartGame
    return () => {
      delete (window as any).restartGame
    }
  }, [restartGame])

  return (
    <canvas
      ref={canvasRef}
      className="game-canvas"
      onMouseMove={handleMouseMove}
    />
  )
}
