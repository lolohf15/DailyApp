import { useMemo } from 'react'
import { formatDateStr, todayStr } from '../lib/date'

const CELL = 16
const GAP = 4
const MONTH_LABEL_HEIGHT = 16

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function buildWeeks(year) {
  const jan1 = new Date(year, 0, 1)
  const dec31 = new Date(year, 11, 31)
  const startOffset = jan1.getDay()

  const days = []
  const cursor = new Date(jan1)
  cursor.setDate(cursor.getDate() - startOffset)

  while (cursor <= dec31 || days.length % 7 !== 0) {
    const inYear = cursor.getFullYear() === year
    days.push({
      date: new Date(cursor),
      dateStr: formatDateStr(cursor),
      inYear,
    })
    cursor.setDate(cursor.getDate() + 1)
    if (cursor > dec31 && days.length % 7 === 0) break
  }

  const weeks = []
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7))
  }
  return weeks
}

function HalfGrid({ weeks, doneSet, color, today, onToggleDate }) {
  const width = weeks.length * (CELL + GAP) - GAP
  const height = MONTH_LABEL_HEIGHT + 7 * (CELL + GAP) - GAP

  let lastMonth = -1
  const monthLabels = []
  weeks.forEach((week, wi) => {
    const firstInYearDay = week.find(d => d.inYear)
    if (!firstInYearDay) return
    const month = firstInYearDay.date.getMonth()
    if (month !== lastMonth) {
      monthLabels.push({ x: wi * (CELL + GAP), label: MONTH_NAMES[month] })
      lastMonth = month
    }
  })

  return (
    <svg viewBox={`0 0 ${width} ${height}`} width="100%" style={{ display: 'block', height: 'auto' }}>
      {monthLabels.map(({ x, label }) => (
        <text key={x} x={x} y={11} fontSize={10} fill="var(--text)">{label}</text>
      ))}
      {weeks.map((week, wi) => (
        <g key={wi} transform={`translate(${wi * (CELL + GAP)}, ${MONTH_LABEL_HEIGHT})`}>
          {week.map((day, di) => {
            if (!day.inYear) return null
            const done = doneSet.has(day.dateStr)
            const editable = onToggleDate && day.dateStr < today
            return (
              <rect
                key={day.dateStr}
                x={0}
                y={di * (CELL + GAP)}
                width={CELL}
                height={CELL}
                rx={4}
                fill={done ? color : 'var(--surface-alt)'}
                style={editable ? { cursor: 'pointer' } : undefined}
                onClick={editable ? () => onToggleDate(day.dateStr, done) : undefined}
              >
                <title>{day.dateStr}{done ? ' — done' : ''}{editable ? ' (tap to edit)' : ''}</title>
              </rect>
            )
          })}
        </g>
      ))}
    </svg>
  )
}

export default function CalendarGrid({ year, doneDates, color, onToggleDate }) {
  const weeks = useMemo(() => buildWeeks(year), [year])
  const doneSet = useMemo(() => new Set(doneDates), [doneDates])
  const today = todayStr()

  const splitIndex = useMemo(() => {
    const idx = weeks.findIndex(week => {
      const firstInYear = week.find(d => d.inYear)
      return firstInYear && firstInYear.date.getMonth() >= 6
    })
    return idx === -1 ? Math.ceil(weeks.length / 2) : idx
  }, [weeks])

  const firstHalf = weeks.slice(0, splitIndex)
  const secondHalf = weeks.slice(splitIndex)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <HalfGrid weeks={firstHalf} doneSet={doneSet} color={color} today={today} onToggleDate={onToggleDate} />
      <HalfGrid weeks={secondHalf} doneSet={doneSet} color={color} today={today} onToggleDate={onToggleDate} />
    </div>
  )
}
