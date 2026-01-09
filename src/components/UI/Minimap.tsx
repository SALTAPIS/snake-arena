import { useMemo } from 'react'
import { useGameStore } from '../../store'
import { ARENA_WIDTH } from '../../constants'
import './Minimap.css'

const MINIMAP_SIZE = 150
const SCALE = MINIMAP_SIZE / ARENA_WIDTH

export function Minimap() {
  const { playerPosition, showMinimap } = useGameStore()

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
          fill="rgba(26, 26, 46, 0.8)"
          rx={4}
        />

        {/* Border */}
        <rect
          x={0}
          y={0}
          width={MINIMAP_SIZE}
          height={MINIMAP_SIZE}
          fill="none"
          stroke="rgba(255, 71, 87, 0.5)"
          strokeWidth={2}
          rx={4}
        />

        {/* Grid lines */}
        {[0.25, 0.5, 0.75].map(ratio => (
          <g key={ratio} stroke="rgba(255, 255, 255, 0.1)" strokeWidth={0.5}>
            <line x1={ratio * MINIMAP_SIZE} y1={0} x2={ratio * MINIMAP_SIZE} y2={MINIMAP_SIZE} />
            <line x1={0} y1={ratio * MINIMAP_SIZE} x2={MINIMAP_SIZE} y2={ratio * MINIMAP_SIZE} />
          </g>
        ))}


        {/* Player position */}
        <circle
          cx={playerDot.x}
          cy={playerDot.y}
          r={4}
          fill="#4ade80"
          stroke="#fff"
          strokeWidth={1}
        />

        {/* Player indicator pulse */}
        <circle
          cx={playerDot.x}
          cy={playerDot.y}
          r={6}
          fill="none"
          stroke="rgba(74, 222, 128, 0.5)"
          strokeWidth={1}
          className="pulse"
        />
      </svg>
    </div>
  )
}
