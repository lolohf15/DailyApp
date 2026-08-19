import { useMemo, useState } from 'react'

export default function LineChart({ data, compact = false }) {
  const height = compact ? 60 : 160
  const width = compact ? 240 : 320
  const padding = compact ? 4 : 20
  const [hover, setHover] = useState(null)

  const { points, maxCount, path, areaPath } = useMemo(() => {
    const maxCount = Math.max(1, ...data.map(d => d.count))
    const stepX = data.length > 1 ? (width - padding * 2) / (data.length - 1) : 0
    const points = data.map((d, i) => {
      const x = padding + i * stepX
      const y = height - padding - (d.count / maxCount) * (height - padding * 2)
      return { x, y, ...d }
    })
    const path = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')
    const areaPath = points.length
      ? `${path} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`
      : ''
    return { points, maxCount, path, areaPath }
  }, [data, width, height, padding])

  const showLabels = !compact && data.length > 0
  const labelStep = Math.max(1, Math.ceil(data.length / 7))

  return (
    <div style={{ position: 'relative' }}>
      <svg width="100%" viewBox={`0 0 ${width} ${height}`} style={{ display: 'block', overflow: 'visible' }}>
        {!compact && [0, 0.5, 1].map(f => (
          <line
            key={f}
            x1={padding} x2={width - padding}
            y1={padding + f * (height - padding * 2)} y2={padding + f * (height - padding * 2)}
            stroke="var(--border)" strokeWidth={1}
          />
        ))}

        {areaPath && (
          <path d={areaPath} fill="var(--accent)" opacity={0.08} stroke="none" />
        )}
        {path && (
          <path d={path} fill="none" stroke="var(--accent)" strokeWidth={compact ? 1.5 : 2} strokeLinecap="round" strokeLinejoin="round" />
        )}

        {points.map((p, i) => (
          <circle
            key={i}
            cx={p.x} cy={p.y}
            r={compact ? 0 : (hover === i ? 3.5 : 2.5)}
            fill="var(--accent)"
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
            style={{ transition: 'r 120ms var(--ease-out)' }}
          >
            <title>{p.label}: {p.count}</title>
          </circle>
        ))}
      </svg>

      {showLabels && (
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
          {points.map((p, i) => (
            (i % labelStep === 0 || i === points.length - 1) ? (
              <span key={i} style={{ fontSize: 10, color: 'var(--muted)' }}>{p.label}</span>
            ) : null
          ))}
        </div>
      )}
    </div>
  )
}
