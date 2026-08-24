import { useState } from 'react'
import SegmentedControl from '../components/SegmentedControl'
import LineChart from '../components/LineChart'
import TaskHistory from '../components/TaskHistory'
import HabitCalendar from '../components/HabitCalendar'
import NotesList from '../components/NotesList'
import { useTaskProgress } from '../hooks/useTaskProgress'
import { useHabits } from '../hooks/useHabits'
import { todayStr } from '../lib/date'

const TABS = [
  { value: 'tasks', label: 'Tasks' },
  { value: 'habits', label: 'Habits' },
  { value: 'notes', label: 'Notes' },
]

const RANGES = [
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
  { value: 'year', label: 'Year' },
]

export default function HistoryPage() {
  const [tab, setTab] = useState('tasks')

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, paddingTop: 20 }}>
      <h1 style={{ fontSize: 20, fontWeight: 600, letterSpacing: '-0.02em' }}>History</h1>

      <SegmentedControl options={TABS} value={tab} onChange={setTab} />

      {tab === 'tasks' && <TasksHistoryTab />}
      {tab === 'habits' && <HabitsHistoryTab />}
      {tab === 'notes' && <NotesList />}
    </div>
  )
}

function TasksHistoryTab() {
  const [range, setRange] = useState('month')
  const { data, loading } = useTaskProgress(range)
  const total = data.reduce((sum, d) => sum + d.count, 0)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 16,
        padding: 16,
      }}>
        <SegmentedControl options={RANGES} value={range} onChange={setRange} />

        <p style={{ fontSize: 22, fontWeight: 600, marginTop: 14, marginBottom: 2 }}>{total}</p>
        <p style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 14 }}>
          completed this {range}
        </p>

        {loading ? (
          <p style={{ color: 'var(--muted)', fontSize: 13 }}>Loading...</p>
        ) : (
          <LineChart data={data} />
        )}
      </div>

      <TaskHistory />
    </div>
  )
}

function HabitsHistoryTab() {
  const { habits, loading } = useHabits(todayStr(), true)
  if (loading) return <p style={{ color: 'var(--muted)', fontSize: 13 }}>Loading...</p>
  return <HabitCalendar habits={habits} />
}
