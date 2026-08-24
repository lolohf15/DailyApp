import { Dumbbell, Repeat } from 'lucide-react'
import { useHabitLog, habitName } from '../hooks/useHabits'
import { addDays, todayStr } from '../lib/date'
import { Card, Loading } from './Card'

function pickFeaturedHabit(habits) {
  if (habits.length === 0) return null

  const maxStreak = Math.max(...habits.map(h => h.streak || 0))
  const isGym = h => habitName(h).trim().toLowerCase().includes('gym')

  if (maxStreak > 0) {
    const topStreak = habits.filter(h => (h.streak || 0) === maxStreak)
    return topStreak.length === 1 ? topStreak[0] : (topStreak.find(isGym) || topStreak[0])
  }
  return habits.find(isGym) || habits[0]
}

export default function WeeklyHabitCard({ habits }) {
  const today = todayStr()
  const featured = pickFeaturedHabit(habits)
  const { dates, loading } = useHabitLog(featured?.id || null, new Date().getFullYear())

  if (!featured) return null

  const isGym = habitName(featured).trim().toLowerCase().includes('gym')
  const Icon = isGym ? Dumbbell : Repeat
  const weekAgo = addDays(today, -6)
  const weekCount = dates.filter(d => d >= weekAgo && d <= today).length

  return (
    <Card to="/habits" label={`${habitName(featured)} this week`}>
      {loading ? (
        <Loading />
      ) : (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <p style={{ fontSize: 26, fontWeight: 600 }}>
            {weekCount}<span style={{ color: 'var(--muted)', fontSize: 16, fontWeight: 400 }}> / 7 days</span>
          </p>
          <Icon size={20} color="var(--muted)" />
        </div>
      )}
    </Card>
  )
}
