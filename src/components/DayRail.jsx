import { useCalendarEvents } from '../hooks/useCalendar'
import { hasDueTime } from '../lib/date'

const START_HOUR = 7
const END_HOUR = 22
const TOTAL_HOURS = END_HOUR - START_HOUR
const HOUR_HEIGHT = 56

function timeToPercent(iso) {
  const d = new Date(iso)
  const minutes = (d.getHours() - START_HOUR) * 60 + d.getMinutes()
  return Math.max(0, Math.min(100, (minutes / (TOTAL_HOURS * 60)) * 100))
}

function durationPercent(startIso, endIso) {
  const s = new Date(startIso)
  const e = new Date(endIso)
  const mins = (e - s) / 60000
  return (mins / (TOTAL_HOURS * 60)) * 100
}

export default function DayRail({ tasks, dateStr, isToday }) {
  const { events } = useCalendarEvents(dateStr)

  const now = new Date()
  const inRange = isToday && now.getHours() >= START_HOUR && now.getHours() < END_HOUR
  const nowPercent = timeToPercent(now.toISOString())

  const timedTasks = tasks.filter(t => hasDueTime(t.due))

  const timedEvents = events.filter(e => e.start?.dateTime)
  const allDayEvents = events.filter(e => e.start?.date && !e.start?.dateTime)

  const hours = Array.from({ length: TOTAL_HOURS }, (_, i) => START_HOUR + i)

  return (
    <div style={{
      background: 'var(--surface)',
      border: '1px solid var(--border)',
      borderRadius: 16,
      overflow: 'hidden',
    }}>
      {allDayEvents.length > 0 && (
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 6,
          padding: '10px 12px',
          borderBottom: '1px solid var(--border)',
        }}>
          {allDayEvents.map(event => (
            <span key={event.id} style={{
              fontSize: 11,
              color: 'var(--success)',
              background: 'rgba(95,217,160,0.1)',
              border: '1px solid rgba(95,217,160,0.3)',
              borderRadius: 6,
              padding: '3px 8px',
            }}>
              {event.summary}
            </span>
          ))}
        </div>
      )}

      <div style={{ position: 'relative', height: TOTAL_HOURS * HOUR_HEIGHT }}>

        {/* Hour grid lines */}
        {hours.map(h => (
          <div key={h} style={{
            position: 'absolute',
            top: (h - START_HOUR) * HOUR_HEIGHT,
            left: 0,
            right: 0,
            height: HOUR_HEIGHT,
            borderBottom: '1px solid var(--border)',
          }}>
            <span style={{
              position: 'absolute',
              top: 5,
              left: 12,
              fontSize: 11,
              color: 'var(--muted)',
              width: 36,
              fontVariantNumeric: 'tabular-nums',
            }}>
              {h}:00
            </span>
          </div>
        ))}

        {/* Current time marker */}
        {inRange && (
          <div style={{
            position: 'absolute',
            top: `${nowPercent}%`,
            left: 50,
            right: 8,
            height: 1,
            background: 'var(--accent)',
            zIndex: 20,
            pointerEvents: 'none',
          }}>
            <div style={{
              position: 'absolute',
              left: -5,
              top: -4,
              width: 9,
              height: 9,
              borderRadius: '50%',
              background: 'var(--accent)',
            }} />
          </div>
        )}

        {/* Task blocks */}
        {timedTasks.map(task => {
          const top = timeToPercent(task.due)
          const name = task.name || 'Task'
          const done = task.status === 'Hecho'
          return (
            <div key={task.id} style={{
              position: 'absolute',
              top: `${top}%`,
              left: 54,
              right: 8,
              background: 'rgba(111,195,255,0.1)',
              borderLeft: '2px solid var(--accent)',
              borderRadius: '0 6px 6px 0',
              padding: '3px 8px',
              fontSize: 12,
              color: done ? 'var(--muted)' : 'var(--text)',
              textDecoration: done ? 'line-through' : 'none',
              zIndex: 10,
              minHeight: 22,
            }}>
              {name}
            </div>
          )
        })}

        {/* Google Calendar event blocks */}
        {timedEvents.map(event => {
          const top = timeToPercent(event.start.dateTime)
          const heightPct = durationPercent(event.start.dateTime, event.end.dateTime)
          return (
            <div key={event.id} style={{
              position: 'absolute',
              top: `${top}%`,
              height: `max(24px, ${heightPct}%)`,
              left: 54,
              right: 8,
              background: 'rgba(95,217,160,0.1)',
              borderLeft: '2px solid var(--success)',
              borderRadius: '0 6px 6px 0',
              padding: '3px 8px',
              fontSize: 12,
              color: 'var(--success)',
              zIndex: 10,
              overflow: 'hidden',
            }}>
              {event.summary}
            </div>
          )
        })}
      </div>
    </div>
  )
}
