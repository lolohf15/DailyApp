import { useState } from 'react'
import { X, ChevronLeft, ChevronRight } from 'lucide-react'
import { useHabitLog, habitName, habitColor } from '../hooks/useHabits'
import { logHabitDay, unlogHabitDay } from '../lib/api'
import { habitColorHex } from '../lib/colors'
import { todayStr } from '../lib/date'
import { WEEKDAY_LABELS, buildMonthGrid } from '../lib/monthGrid'
import NavIconButton from './NavIconButton'

export default function HabitLogModal({ habit, onClose }) {
  const now = new Date()
  const [viewYear, setViewYear] = useState(now.getFullYear())
  const [viewMonth, setViewMonth] = useState(now.getMonth())

  const color = habitColorHex(habitColor(habit))
  const { dates, loading, refetch } = useHabitLog(habit.id, viewYear)
  const doneSet = new Set(dates)
  const today = todayStr()

  const cells = buildMonthGrid(viewYear, viewMonth)
  const label = new Date(viewYear, viewMonth, 1).toLocaleDateString('en', { month: 'long', year: 'numeric' })

  function goPrevMonth() {
    if (viewMonth === 0) { setViewYear(y => y - 1); setViewMonth(11) }
    else setViewMonth(m => m - 1)
  }
  function goNextMonth() {
    if (viewMonth === 11) { setViewYear(y => y + 1); setViewMonth(0) }
    else setViewMonth(m => m + 1)
  }

  async function handleToggle(dateStr, done) {
    if (done) await unlogHabitDay(habit.id, dateStr)
    else await logHabitDay(habit.id, dateStr)
    refetch()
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
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
          <h2 style={{ fontSize: 16, fontWeight: 600 }}>{habitName(habit)}</h2>
          <button
            onClick={onClose}
            aria-label="Close"
            style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', padding: 4 }}
          >
            <X size={18} />
          </button>
        </div>
        <p style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 18 }}>
          Tap a past day to log it, or undo one you added by mistake.
        </p>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <NavIconButton onClick={goPrevMonth} label="Previous month"><ChevronLeft size={16} /></NavIconButton>
          <span style={{ fontSize: 14, fontWeight: 600 }}>{label}</span>
          <NavIconButton onClick={goNextMonth} label="Next month"><ChevronRight size={16} /></NavIconButton>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6, marginBottom: 4 }}>
          {WEEKDAY_LABELS.map((w, i) => (
            <div key={i} style={{ textAlign: 'center', fontSize: 10, color: 'var(--muted)', fontWeight: 600, padding: '4px 0' }}>
              {w}
            </div>
          ))}
        </div>

        {loading ? (
          <p style={{ fontSize: 13, color: 'var(--muted)', padding: '16px 0' }}>Loading...</p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6 }}>
            {cells.map(cell => {
              const isToday = cell.dateStr === today
              const done = doneSet.has(cell.dateStr)
              const editable = cell.inMonth && cell.dateStr < today

              return (
                <button
                  key={cell.dateStr}
                  onClick={() => editable && handleToggle(cell.dateStr, done)}
                  disabled={!editable}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    aspectRatio: '1',
                    borderRadius: 10,
                    border: isToday ? `1.5px solid ${color}` : '1px solid transparent',
                    background: done ? color : 'var(--surface-alt)',
                    color: done ? 'var(--bg)' : cell.inMonth ? 'var(--text)' : 'var(--border)',
                    fontSize: 13,
                    fontWeight: isToday || done ? 600 : 400,
                    cursor: editable ? 'pointer' : 'default',
                    opacity: cell.inMonth ? 1 : 0.35,
                  }}
                >
                  {cell.date.getDate()}
                </button>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
