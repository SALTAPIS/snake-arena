import { useMemo } from 'react'
import { useGameStore } from '../../store'
import { ARENA_WIDTH, BACKGROUND_PRESETS, PLAYER_SKINS } from '../../constants'
import './Minimap.css'

const MINIMAP_SIZE = 150
const SCALE = MINIMAP_SIZE / ARENA_WIDTH

// Helper to add opacity to hex color
function hexToRgba(hex: string, alpha: number): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  if (!result) return `rgba(26, 26, 46, ${alpha})`
  const r = parseInt(result[1], 16)
  const g = parseInt(result[2], 16)
  const b = parseInt(result[3], 16)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

export function Minimap() {
  const { playerPosition, showMinimap, backgroundPreset, playerSkin } = useGameStore()

  const preset = BACKGROUND_PRESETS[backgroundPreset] || BACKGROUND_PRESETS.dark
  const skin = PLAYER_SKINS[playerSkin] || PLAYER_SKINS.classic

  const playerDot = useMemo(() => ({
    x: playerPosition.x * SCALE,
    y: playerPosition.y * SCALE,
  }), [playerPosition])

  if (!showMinimap) return null

  return (
    <div className="minimap">
      <svg width={MINIMAP_SIZE} height={MINIMAP_SIZE} viewBox={`0 0 ${MINIMAP_SIZE} ${MINIMAP_SIZE}`}>
        {/* Background */}
        <rect
          x={0}
          y={0}
          width={MINIMAP_SIZE}
          height={MINIMAP_SIZE}
          fill={hexToRgba(preset.bgColor, 0.8)}
          rx={4}
        />

        {/* Border */}
        <rect
          x={0}
          y={0}
          width={MINIMAP_SIZE}
          height={MINIMAP_SIZE}
          fill="none"
          stroke={hexToRgba(preset.boundaryColor, 0.5)}
          strokeWidth={2}
          rx={4}
        />

        {/* Grid lines */}
        {[0.25, 0.5, 0.75].map(ratio => (
          <g key={ratio} stroke={hexToRgba(preset.gridColor, 0.3)} strokeWidth={0.5}>
            <line x1={ratio * MINIMAP_SIZE} y1={0} x2={ratio * MINIMAP_SIZE} y2={MINIMAP_SIZE} />
            <line x1={0} y1={ratio * MINIMAP_SIZE} x2={MINIMAP_SIZE} y2={ratio * MINIMAP_SIZE} />
          </g>
        ))}


        {/* Player position */}
        <circle
          cx={playerDot.x}
          cy={playerDot.y}
          r={4}
          fill={skin.colors.primary}
          stroke="#fff"
          strokeWidth={1}
        />

        {/* Player indicator pulse */}
        <circle
          cx={playerDot.x}
          cy={playerDot.y}
          r={6}
          fill="none"
          stroke={hexToRgba(skin.colors.primary, 0.5)}
          strokeWidth={1}
          className="pulse"
        />
      </svg>
    </div>
  )
}
