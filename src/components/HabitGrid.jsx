import { Flame, Check, Pencil } from 'lucide-react'
import { habitColor } from '../hooks/useHabits'
import { habitColorHex } from '../lib/colors'

export default function HabitGrid({ habits, loading, toggle, isDoneOnViewedDate, isToday, onEdit }) {
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 10, paddingLeft: 2 }}>
        <Flame size={15} style={{ color: 'var(--muted)' }} />
        <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--muted)', letterSpacing: '0.07em', textTransform: 'uppercase' }}>
          Habits
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {loading && <p style={{ color: 'var(--muted)', fontSize: 13 }}>Loading...</p>}

        {habits.map(habit => {
          const name = habit.name || ''
          const done = isDoneOnViewedDate(habit)
          const streak = habit.streak || 0
          const color = habitColorHex(habitColor(habit))

          return (
            <div
              key={habit.id}
              onClick={() => isToday && toggle(habit.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '13px 14px',
                background: 'var(--surface)',
                border: `1px solid ${done ? `${color}66` : 'var(--border)'}`,
                borderRadius: 12,
                cursor: isToday ? 'pointer' : 'default',
                opacity: isToday ? 1 : 0.7,
                transition: 'border-color 0.15s',
              }}
            >
              <div style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: done ? `${color}22` : 'var(--surface-alt)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                transition: 'background 0.15s',
              }}>
                {done ? <Check size={17} color={color} strokeWidth={2.5} /> : (
                  <span style={{ width: 10, height: 10, borderRadius: '50%', background: color, opacity: 0.5 }} />
                )}
              </div>

              <span style={{
                flex: 1,
                fontSize: 14,
                fontWeight: 500,
                color: done ? 'var(--text)' : 'var(--muted)',
                transition: 'color 0.15s',
              }}>
                {name}
              </span>

              {streak > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Flame size={13} color="var(--success)" />
                  <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--success)', fontVariantNumeric: 'tabular-nums' }}>
                    {streak}
                  </span>
                </div>
              )}

              {onEdit && (
                <button
                  onClick={e => { e.stopPropagation(); onEdit(habit) }}
                  aria-label="Edit habit"
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--muted)',
                    cursor: 'pointer',
                    padding: 4,
                    display: 'flex',
                    flexShrink: 0,
                  }}
                >
                  <Pencil size={14} />
                </button>
              )}

              <div style={{
                width: 22,
                height: 22,
                borderRadius: '50%',
                background: done ? color : 'transparent',
                border: `1.5px solid ${done ? color : 'var(--border)'}`,
                flexShrink: 0,
                transition: 'background-color 150ms ease, border-color 150ms ease',
              }} />
            </div>
          )
        })}
      </div>
    </div>
  )
}
