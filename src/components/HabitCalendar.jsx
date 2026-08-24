import { useState, useEffect } from 'react'
import { CalendarDays, Maximize2 } from 'lucide-react'
import CalendarGrid from './CalendarGrid'
import SegmentedControl from './SegmentedControl'
import HabitLogModal from './HabitLogModal'
import { useHabitLog } from '../hooks/useHabits'
import { habitName, habitColor } from '../hooks/useHabits'
import { habitColorHex } from '../lib/colors'
import { logHabitDay, unlogHabitDay } from '../lib/api'

export default function HabitCalendar({ habits }) {
  const currentYear = new Date().getFullYear()
  const years = [currentYear - 2, currentYear - 1, currentYear]

  const [selectedHabitId, setSelectedHabitId] = useState(habits[0]?.id || null)
  const [selectedYear, setSelectedYear] = useState(currentYear)
  const [showLogModal, setShowLogModal] = useState(false)

  useEffect(() => {
    if ((!selectedHabitId || !habits.some(h => h.id === selectedHabitId)) && habits.length > 0) {
      setSelectedHabitId(habits[0].id)
    }
  }, [habits, selectedHabitId])

  const selectedHabit = habits.find(h => h.id === selectedHabitId)
  const color = selectedHabit ? habitColorHex(habitColor(selectedHabit)) : 'var(--accent)'
  const { dates, loading, refetch } = useHabitLog(selectedHabitId, selectedYear)

  async function handleToggleDate(dateStr, wasDone) {
    if (!selectedHabitId) return
    if (wasDone) await unlogHabitDay(selectedHabitId, dateStr)
    else await logHabitDay(selectedHabitId, dateStr)
    refetch()
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 10, paddingLeft: 2 }}>
        <CalendarDays size={15} style={{ color: 'var(--muted)' }} />
        <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--muted)', letterSpacing: '0.07em', textTransform: 'uppercase', flex: 1 }}>
          Calendar
        </span>
        {selectedHabit && (
          <button
            onClick={() => setShowLogModal(true)}
            aria-label="Expand calendar to log a past day"
            style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', display: 'flex', padding: 2 }}
          >
            <Maximize2 size={14} />
          </button>
        )}
      </div>

      {habits.length === 0 ? (
        <div style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: 16,
          padding: 16,
        }}>
          <p style={{ fontSize: 13, color: 'var(--muted)' }}>Create a habit to see its consistency calendar.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 2 }}>
            {habits.map(h => {
              const hColor = habitColorHex(habitColor(h))
              const active = h.id === selectedHabitId
              return (
                <button
                  key={h.id}
                  onClick={() => setSelectedHabitId(h.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    flexShrink: 0,
                    padding: '7px 12px',
                    borderRadius: 10,
                    border: `1px solid ${active ? hColor : 'var(--border)'}`,
                    background: active ? `${hColor}22` : 'var(--surface-alt)',
                    color: active ? 'var(--text)' : 'var(--muted)',
                    fontSize: 13,
                    fontWeight: active ? 600 : 500,
                    cursor: 'pointer',
                    transition: 'all 150ms var(--ease-out)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: hColor, flexShrink: 0 }} />
                  {habitName(h)}
                </button>
              )
            })}
          </div>

          <SegmentedControl
            options={years.map(y => ({ value: String(y), label: String(y) }))}
            value={String(selectedYear)}
            onChange={v => setSelectedYear(Number(v))}
          />

          <div style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 16,
            padding: 14,
          }}>
            {loading ? (
              <p style={{ fontSize: 13, color: 'var(--muted)' }}>Loading...</p>
            ) : (
              <>
                <CalendarGrid year={selectedYear} doneDates={dates} color={color} onToggleDate={handleToggleDate} />
                <p style={{ fontSize: 11, color: 'var(--muted)', marginTop: 10 }}>
                  Tap a past day to mark it done or undo it — for logging a day you forgot at the time.
                </p>
              </>
            )}
          </div>
        </div>
      )}

      {showLogModal && selectedHabit && (
        <HabitLogModal habit={selectedHabit} onClose={() => setShowLogModal(false)} />
      )}
    </div>
  )
}
