import { useState } from 'react'
import { useCalendarEvents } from '../hooks/useCalendar'
import { hasDueTime } from '../lib/date'
import { layoutDayItems, ASSUMED_TASK_DURATION_MIN } from '../lib/dayRailLayout'
import EventDetailModal from './EventDetailModal'

const START_HOUR = 7
const END_HOUR = 22
const TOTAL_HOURS = END_HOUR - START_HOUR
const HOUR_HEIGHT = 56
const GUTTER = 54
const RIGHT_MARGIN = 8
const COL_GAP = 4
const MIN_EVENT_PX = 24
// Events render with a 24px minimum height (see MIN_EVENT_PX below), so two
// short back-to-back events can visually collide even if their real
// start/end times don't overlap. Give the collision layout the same
// minimum footprint the renderer actually draws, so it "sees" what's on screen.
const MIN_EVENT_DURATION_MIN = Math.ceil((MIN_EVENT_PX / HOUR_HEIGHT) * 60)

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

export default function DayRail({ tasks, dateStr, isToday, onEditTask }) {
  const { events } = useCalendarEvents(dateStr)
  const [selectedEvent, setSelectedEvent] = useState(null)

  const now = new Date()
  const inRange = isToday && now.getHours() >= START_HOUR && now.getHours() < END_HOUR
  const nowPercent = timeToPercent(now.toISOString())

  const timedTasks = tasks.filter(t => hasDueTime(t.due))

  const timedEvents = events.filter(e => e.start?.dateTime)
  const allDayEvents = events.filter(e => e.start?.date && !e.start?.dateTime)

  const hours = Array.from({ length: TOTAL_HOURS }, (_, i) => START_HOUR + i)

  const combined = [
    ...timedTasks.map(t => ({
      id: `task-${t.id}`,
      type: 'task',
      startIso: t.due,
      endIso: new Date(new Date(t.due).getTime() + ASSUMED_TASK_DURATION_MIN * 60000).toISOString(),
      task: t,
    })),
    ...timedEvents.map(e => {
      const start = new Date(e.start.dateTime)
      const realEnd = new Date(e.end.dateTime)
      const minEnd = new Date(start.getTime() + MIN_EVENT_DURATION_MIN * 60000)
      return {
        id: `event-${e.id}`,
        type: 'event',
        startIso: e.start.dateTime,
        endIso: (realEnd > minEnd ? realEnd : minEnd).toISOString(),
        event: e,
      }
    }),
  ]
  const laidOut = layoutDayItems(combined)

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
            <button
              key={event.id}
              onClick={() => setSelectedEvent(event)}
              style={{
                fontSize: 11,
                color: 'var(--success)',
                background: 'rgba(95,217,160,0.1)',
                border: '1px solid rgba(95,217,160,0.3)',
                borderRadius: 6,
                padding: '3px 8px',
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              {event.summary}
            </button>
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

        {/* Task and calendar-event blocks, laid out side-by-side when they overlap */}
        {laidOut.map(item => {
          const top = timeToPercent(item.startIso)
          const colWidth = `calc((100% - ${GUTTER}px - ${RIGHT_MARGIN}px - ${(item.colCount - 1) * COL_GAP}px) / ${item.colCount})`
          const left = `calc(${GUTTER}px + ${item.col} * (${colWidth} + ${COL_GAP}px))`

          if (item.type === 'task') {
            const task = item.task
            const name = task.name || 'Task'
            const done = task.status === 'Hecho'
            return (
              <div
                key={item.id}
                onClick={() => onEditTask && onEditTask(task)}
                style={{
                  position: 'absolute',
                  top: `${top}%`,
                  left,
                  width: colWidth,
                  background: 'rgba(111,195,255,0.1)',
                  borderLeft: '2px solid var(--accent)',
                  borderRadius: '0 6px 6px 0',
                  padding: '3px 8px',
                  fontSize: 12,
                  color: done ? 'var(--muted)' : 'var(--text)',
                  textDecoration: done ? 'line-through' : 'none',
                  zIndex: 10,
                  minHeight: 22,
                  overflow: 'hidden',
                  whiteSpace: item.colCount > 1 ? 'nowrap' : 'normal',
                  textOverflow: item.colCount > 1 ? 'ellipsis' : 'clip',
                  cursor: onEditTask ? 'pointer' : 'default',
                }}
              >
                {name}
              </div>
            )
          }

          const event = item.event
          const heightPct = durationPercent(event.start.dateTime, event.end.dateTime)
          return (
            <div
              key={item.id}
              onClick={() => setSelectedEvent(event)}
              style={{
                position: 'absolute',
                top: `${top}%`,
                height: `max(${MIN_EVENT_PX}px, ${heightPct}%)`,
                left,
                width: colWidth,
                background: 'rgba(95,217,160,0.1)',
                borderLeft: '2px solid var(--success)',
                borderRadius: '0 6px 6px 0',
                padding: '3px 8px',
                fontSize: 12,
                color: 'var(--success)',
                zIndex: 10,
                overflow: 'hidden',
                whiteSpace: item.colCount > 1 ? 'nowrap' : 'normal',
                textOverflow: item.colCount > 1 ? 'ellipsis' : 'clip',
                cursor: 'pointer',
              }}
            >
              {event.summary}
            </div>
          )
        })}
      </div>

      {selectedEvent && (
        <EventDetailModal event={selectedEvent} onClose={() => setSelectedEvent(null)} />
      )}
    </div>
  )
}
