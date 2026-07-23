/**
 * @file InterestRadarChart.tsx
 * @description Simple SVG radar chart for visualising RIASEC interest scores.
 */

import type { RiaType } from '../types'

/**
 * @description Props for InterestRadarChart component.
 */
interface InterestRadarChartProps {
  /** Scores for each RIASEC dimension. */
  scores: Record<RiaType, number>
}

/**
 * @description Light-weight SVG radar chart without external dependencies.
 */
export function InterestRadarChart({ scores }: InterestRadarChartProps) {
  const keys: RiaType[] = ['R', 'I', 'A', 'S', 'E', 'C']
  const maxScore = Math.max(...keys.map((k) => scores[k]), 1)
  const size = 260
  const center = size / 2
  const radius = size / 2 - 24

  /**
   * @description Convert score at index to SVG coordinates on the radar.
   */
  const pointFor = (index: number, score: number) => {
    const angle = (Math.PI / 2) + (index * (2 * Math.PI)) / keys.length
    const ratio = score / maxScore
    const r = radius * ratio
    const x = center + r * Math.cos(angle)
    const y = center - r * Math.sin(angle)
    return `${x},${y}`
  }

  const polygonPoints = keys.map((key, index) => pointFor(index, scores[key])).join(' ')

  const gridLevels = 3
  const gridPolygons: string[] = []
  for (let level = 1; level <= gridLevels; level += 1) {
    const levelRadius = (radius * level) / gridLevels
    const levelPoints = keys
      .map((_, index) => {
        const angle = (Math.PI / 2) + (index * (2 * Math.PI)) / keys.length
        const x = center + levelRadius * Math.cos(angle)
        const y = center - levelRadius * Math.sin(angle)
        return `${x},${y}`
      })
      .join(' ')
    gridPolygons.push(levelPoints)
  }

  return (
    <svg width={size} height={size} className="mx-auto">
      <g>
        {gridPolygons.map((pts, idx) => (
          <polygon
            key={idx}
            points={pts}
            fill="none"
            stroke="#FED7AA"
            strokeWidth={1}
          />
        ))}
        {keys.map((key, index) => {
          const angle = (Math.PI / 2) + (index * (2 * Math.PI)) / keys.length
          const x = center + radius * Math.cos(angle)
          const y = center - radius * Math.sin(angle)
          return (
            <line
              key={key}
              x1={center}
              y1={center}
              x2={x}
              y2={y}
              stroke="#FED7AA"
              strokeWidth={1}
            />
          )
        })}
        <polygon
          points={polygonPoints}
          fill="#FDBA74"
          fillOpacity={0.35}
          stroke="#FB923C"
          strokeWidth={2}
        />
        {keys.map((key, index) => {
          const angle = (Math.PI / 2) + (index * (2 * Math.PI)) / keys.length
          const x = center + (radius + 14) * Math.cos(angle)
          const y = center - (radius + 14) * Math.sin(angle)
          const labelX = center + (radius + 4) * Math.cos(angle)
          const labelY = center - (radius + 4) * Math.sin(angle)
          return (
            <g key={key}>
              <circle cx={labelX} cy={labelY} r={4} fill="#FB923C" />
              <text
                x={x}
                y={y}
                textAnchor="middle"
                dominantBaseline="middle"
                className="fill-gray-800 text-xs"
              >
                {key}
              </text>
            </g>
          )
        })}
      </g>
    </svg>
  )
}