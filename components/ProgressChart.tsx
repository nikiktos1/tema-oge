'use client'

import type { ChartPoint } from '@/lib/analytics'

/** Простой SVG-график накопления верных ответов без внешних библиотек. */
export default function ProgressChart({ points }: { points: ChartPoint[] }) {
  if (points.length === 0) return null

  const width = 600
  const height = 180
  const padding = 28
  const maxValue = Math.max(1, ...points.map((point) => point.value))
  const stepX = (width - padding * 2) / Math.max(1, points.length - 1)
  const coordinates = points.map((point, index) => ({
    x: padding + index * stepX,
    y: height - padding - (point.value / maxValue) * (height - padding * 2),
    ...point,
  }))
  const line = coordinates.map((point) => `${point.x},${point.y}`).join(' ')
  const area = `M ${coordinates[0].x} ${height - padding} L ${line.replaceAll(' ', ' L ')} L ${
    coordinates[coordinates.length - 1].x
  } ${height - padding} Z`

  return (
    <div className="w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-44 w-full" role="img" aria-label="График прогресса">
        {[0, 0.5, 1].map((ratio) => {
          const y = height - padding - ratio * (height - padding * 2)
          return (
            <g key={ratio}>
              <line x1={padding} x2={width - padding} y1={y} y2={y} stroke="#e2e8f0" strokeDasharray="4 4" />
              <text x={4} y={y + 4} fontSize="10" fill="#94a3b8">
                {Math.round(ratio * maxValue)}
              </text>
            </g>
          )
        })}
        <path d={area} fill="url(#progressGradient)" />
        <polyline points={line} fill="none" stroke="#4f46e5" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
        {coordinates.map((point) => (
          <g key={point.label}>
            <circle cx={point.x} cy={point.y} r="4" fill="#4f46e5" stroke="white" strokeWidth="2" />
            <text x={point.x} y={height - 8} fontSize="10" textAnchor="middle" fill="#64748b">
              {point.label}
            </text>
          </g>
        ))}
        <defs>
          <linearGradient id="progressGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6366f1" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  )
}
