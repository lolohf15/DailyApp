import { Flame } from 'lucide-react'
import { habitName, habitColor } from '../hooks/useHabits'
import { habitColorHex } from '../lib/colors'
import { Loading } from './Card'

export default function HabitStreakList({ habits, loading, isDoneOnViewedDate, toggleHabit }) {
  if (loading) return <Loading />
  if (habits.length === 0) return <p style={{ fontSize: 13, color: 'var(--muted)' }}>No habits yet</p>

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {habits.map(h => {
        const name = habitName(h)
        const streak = h.streak || 0
        const done = isDoneOnViewedDate(h)
        const color = habitColorHex(habitColor(h))
        return (
          <button
            key={h.id}
            onClick={() => toggleHabit(h.id)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              background: 'none',
              border: 'none',
              padding: 0,
              cursor: 'pointer',
              width: '100%',
              textAlign: 'left',
            }}
          >
            <div style={{
              width: 22,
              height: 22,
              borderRadius: '50%',
              background: done ? color : 'transparent',
              border: `1.5px solid ${done ? color : 'var(--border)'}`,
              flexShrink: 0,
              transition: 'background-color 150ms var(--ease-out), border-color 150ms var(--ease-out)',
            }} />
            <span style={{ flex: 1, fontSize: 14, color: done ? 'var(--text)' : 'var(--muted)' }}>{name}</span>
            {streak > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <Flame size={13} color="var(--success)" />
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--success)' }}>{streak}</span>
              </div>
            )}
          </button>
        )
      })}
    </div>
  )
}
