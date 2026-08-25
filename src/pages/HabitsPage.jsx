import { useState } from 'react'
import { Plus } from 'lucide-react'
import HabitGrid from '../components/HabitGrid'
import HabitCalendar from '../components/HabitCalendar'
import HabitEditForm from '../components/HabitEditForm'
import HabitForm from '../components/HabitForm'
import { useHabits, useUpdateHabit, useCreateHabit, useDeleteHabit } from '../hooks/useHabits'
import { logHabitDay, unlogHabitDay } from '../lib/api'
import { todayStr } from '../lib/date'

export default function HabitsPage() {
  const today = todayStr()
  const { habits, loading, toggle, isDoneOnViewedDate, refetch } = useHabits(today, true)
  const { save: saveHabit } = useUpdateHabit()
  const { create: createHabit } = useCreateHabit()
  const { remove: removeHabit } = useDeleteHabit()
  const [editingHabit, setEditingHabit] = useState(null)
  const [showForm, setShowForm] = useState(false)

  async function handleUpdateHabit(form) {
    const oldDate = editingHabit.last_completed || null
    await saveHabit(editingHabit.id, form)

    if (oldDate && oldDate !== form.lastCompleted) {
      await unlogHabitDay(editingHabit.id, oldDate)
    }
    if (form.lastCompleted) {
      await logHabitDay(editingHabit.id, form.lastCompleted)
    }
    refetch()
  }

  async function handleDeleteHabit() {
    await removeHabit(editingHabit.id)
    refetch()
  }

  async function handleCreateHabit(form) {
    await createHabit(form)
    refetch()
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, paddingTop: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h1 style={{ fontSize: 20, fontWeight: 600, letterSpacing: '-0.02em' }}>Habits</h1>
        <button
          onClick={() => setShowForm(true)}
          aria-label="New habit"
          style={{
            width: 32,
            height: 32,
            borderRadius: 10,
            border: 'none',
            background: 'var(--accent)',
            color: 'var(--bg)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            flexShrink: 0,
          }}
        >
          <Plus size={18} />
        </button>
      </div>

      <HabitGrid
        habits={habits}
        loading={loading}
        toggle={toggle}
        isDoneOnViewedDate={isDoneOnViewedDate}
        isToday={true}
        onEdit={setEditingHabit}
      />

      {!loading && <HabitCalendar habits={habits} />}

      {showForm && (
        <HabitForm
          onSubmit={handleCreateHabit}
          onClose={() => setShowForm(false)}
        />
      )}

      {editingHabit && (
        <HabitEditForm
          habit={editingHabit}
          onSubmit={handleUpdateHabit}
          onDelete={handleDeleteHabit}
          onClose={() => setEditingHabit(null)}
        />
      )}
    </div>
  )
}
