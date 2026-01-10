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

  const { setStatus, setPlayerScore, setPlayerPosition, setLeaderboard, controlScheme, gameOverSound, backgroundPreset, playerSkin, playerName } = useGameStore()

  // Detect touch device
  const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0

  // Initialize game
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    // Initialize audio with saved preferences
    AudioManager.init()
    AudioManager.setGameOverSound(gameOverSound)

    // Create renderer with saved preferences
    const renderer = new Renderer(canvas)
    renderer.setBackgroundPreset(backgroundPreset)
    renderer.setPlayerSkin(playerSkin)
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

    engine.setPlayerName(playerName)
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
        // Update player input (mouse or touch - both use mousePositionRef)
        if (controlScheme === 'mouse' || isTouchDevice) {
          const camera = renderer.getCamera()
          const worldPos = camera.screenToWorld(mousePositionRef.current)
          engine.setPlayerTarget(worldPos)
        }

        // Update game
        engine.update(deltaTime)

        // Update player position for minimap
        const player = engine.getPlayer()
        if (player) {
          const head = player.getHead()
          setPlayerPosition(head)
        }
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
  }, [setStatus, setPlayerScore, setPlayerPosition, setLeaderboard, isTouchDevice, playerName])

  // Mouse input handler
  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    mousePositionRef.current = { x: e.clientX, y: e.clientY }
  }, [])

  // Touch input handlers - use native events to prevent fullscreen exit on iOS
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const handleTouchStart = (e: TouchEvent) => {
      e.preventDefault()
      e.stopPropagation()
      const touch = e.touches[0]
      mousePositionRef.current = { x: touch.clientX, y: touch.clientY }
    }

    const handleTouchMove = (e: TouchEvent) => {
      e.preventDefault()
      e.stopPropagation()
      const touch = e.touches[0]
      mousePositionRef.current = { x: touch.clientX, y: touch.clientY }
    }

    const handleTouchEnd = (e: TouchEvent) => {
      e.preventDefault()
      e.stopPropagation()
    }

    // Use passive: false to allow preventDefault() - critical for iOS fullscreen
    canvas.addEventListener('touchstart', handleTouchStart, { passive: false })
    canvas.addEventListener('touchmove', handleTouchMove, { passive: false })
    canvas.addEventListener('touchend', handleTouchEnd, { passive: false })

    return () => {
      canvas.removeEventListener('touchstart', handleTouchStart)
      canvas.removeEventListener('touchmove', handleTouchMove)
      canvas.removeEventListener('touchend', handleTouchEnd)
    }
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
      engine.setPlayerName(playerName)
      engine.reset()
      AudioManager.startMusic()
      setStatus('playing')
      setPlayerScore(3)
    }
  }, [setStatus, setPlayerScore, playerName])

  // Pause game
  const pauseGame = useCallback(() => {
    const engine = engineRef.current
    if (engine) {
      engine.pause()
    }
  }, [])

  // Resume game
  const resumeGame = useCallback(() => {
    const engine = engineRef.current
    if (engine) {
      engine.resume()
    }
  }, [])

  // Sync game over sound setting with AudioManager
  useEffect(() => {
    AudioManager.setGameOverSound(gameOverSound)
  }, [gameOverSound])

  // Sync background preset with Renderer
  useEffect(() => {
    const renderer = rendererRef.current
    if (renderer) {
      renderer.setBackgroundPreset(backgroundPreset)
    }
  }, [backgroundPreset])

  // Sync player skin with Renderer
  useEffect(() => {
    const renderer = rendererRef.current
    if (renderer) {
      renderer.setPlayerSkin(playerSkin)
    }
  }, [playerSkin])

  // Expose game control functions
  useEffect(() => {
    const win = window as any
    win.restartGame = restartGame
    win.pauseGame = pauseGame
    win.resumeGame = resumeGame
    return () => {
      delete win.restartGame
      delete win.pauseGame
      delete win.resumeGame
    }
  }, [restartGame, pauseGame, resumeGame])

  return (
    <canvas
      ref={canvasRef}
      className="game-canvas"
      onMouseMove={handleMouseMove}
    />
  )
}
