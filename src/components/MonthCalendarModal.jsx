import { useState } from 'react'
import { X, ChevronLeft, ChevronRight } from 'lucide-react'
import { useMonthActivity } from '../hooks/useMonthActivity'
import { todayStr } from '../lib/date'
import { WEEKDAY_LABELS, buildMonthGrid } from '../lib/monthGrid'
import NavIconButton from './NavIconButton'

export default function MonthCalendarModal({ initialDateStr, onSelectDate, onClose }) {
  const initial = initialDateStr ? new Date(`${initialDateStr}T00:00:00`) : new Date()
  const [viewYear, setViewYear] = useState(initial.getFullYear())
  const [viewMonth, setViewMonth] = useState(initial.getMonth())

  const { tasksByDate, eventsByDate } = useMonthActivity(viewYear, viewMonth)
  const cells = buildMonthGrid(viewYear, viewMonth)
  const today = todayStr()

  const label = new Date(viewYear, viewMonth, 1).toLocaleDateString('en', { month: 'long', year: 'numeric' })

  function goPrevMonth() {
    if (viewMonth === 0) { setViewYear(y => y - 1); setViewMonth(11) }
    else setViewMonth(m => m - 1)
  }
  function goNextMonth() {
    if (viewMonth === 11) { setViewYear(y => y + 1); setViewMonth(0) }
    else setViewMonth(m => m + 1)
  }

  return (
    <div
        onClick={onClose}
        className="sheet-backdrop"
        style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.6)',
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        zIndex: 200,
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        className="sheet"
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderBottom: 'none',
          borderRadius: '20px 20px 0 0',
          padding: '20px 20px calc(20px + env(safe-area-inset-bottom, 0px))',
          width: '100%',
          maxWidth: 480,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
          <h2 style={{ fontSize: 16, fontWeight: 600 }}>Calendar</h2>
          <button
            onClick={onClose}
            aria-label="Close"
            style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', padding: 4 }}
          >
            <X size={18} />
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <NavIconButton onClick={goPrevMonth} label="Previous month"><ChevronLeft size={16} /></NavIconButton>
          <span style={{ fontSize: 14, fontWeight: 600 }}>{label}</span>
          <NavIconButton onClick={goNextMonth} label="Next month"><ChevronRight size={16} /></NavIconButton>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4, marginBottom: 4 }}>
          {WEEKDAY_LABELS.map((w, i) => (
            <div key={i} style={{ textAlign: 'center', fontSize: 10, color: 'var(--muted)', fontWeight: 600, padding: '4px 0' }}>
              {w}
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4 }}>
          {cells.map(cell => {
            const isToday = cell.dateStr === today
            const isSelected = cell.dateStr === initialDateStr
            const hasTasks = tasksByDate.has(cell.dateStr)
            const hasEvents = eventsByDate.has(cell.dateStr)

            return (
              <button
                key={cell.dateStr}
                onClick={() => { onSelectDate(cell.dateStr); onClose() }}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 3,
                  aspectRatio: '1',
                  borderRadius: 10,
                  border: isToday ? '1.5px solid var(--accent)' : '1px solid transparent',
                  background: isSelected ? 'var(--surface-alt)' : 'transparent',
                  color: cell.inMonth ? 'var(--text)' : 'var(--border)',
                  fontSize: 13,
                  fontWeight: isToday ? 600 : 400,
                  cursor: 'pointer',
                }}
              >
                <span>{cell.date.getDate()}</span>
                <span style={{ display: 'flex', gap: 3, height: 4 }}>
                  {hasTasks && <span style={{ width: 4, height: 4, borderRadius: '50%', background: 'var(--accent)' }} />}
                  {hasEvents && <span style={{ width: 4, height: 4, borderRadius: '50%', background: 'var(--success)' }} />}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
