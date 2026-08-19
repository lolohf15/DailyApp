import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight, Flame, Plus, Dumbbell } from 'lucide-react'
import LineChart from '../components/LineChart'
import AddTaskForm from '../components/AddTaskForm'
import NoteOfTheDay from '../components/NoteOfTheDay'
import TaskList from '../components/TaskList'
import { useTasksForDate, useTasksInRange, useCreateTask, useUpdateTask, useDeleteTask } from '../hooks/useTasks'
import { useHabits, useHabitLog, habitName, habitColor } from '../hooks/useHabits'
import { habitColorHex } from '../lib/colors'
import { useTaskProgress } from '../hooks/useTaskProgress'
import { todayStr, addDays, formatDateStr } from '../lib/date'

export default function Home() {
  const today = todayStr()
  const weekStart = addDays(today, 1)
  const weekEnd = addDays(today, 6)
  const [showForm, setShowForm] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const { tasks, loading: tasksLoading, refetch: refetchTasks } = useTasksForDate(today)
  const { tasks: weekTasks, loading: weekTasksLoading, toggle: toggleWeekTask, refetch: refetchWeekTasks } = useTasksInRange(weekStart, weekEnd)
  const { habits, loading: habitsLoading, toggle: toggleHabit, isDoneOnViewedDate } = useHabits(today, true)
  const { data: weekData, loading: chartLoading } = useTaskProgress('week')
  const { create: createTask } = useCreateTask()
  const { save: saveTask } = useUpdateTask()
  const { remove: removeTask } = useDeleteTask()

  const gymHabit = habits.find(h => habitName(h).trim().toLowerCase() === 'gym')
  const { dates: gymDates, loading: gymLoading } = useHabitLog(gymHabit?.id || null, new Date().getFullYear())

  const doneCount = tasks.filter(t => t.status === 'Hecho').length
  const totalCount = tasks.length

  const weekAgo = addDays(today, -6)
  const gymThisWeek = gymDates.filter(d => d >= weekAgo && d <= today).length

  async function handleCreateTask(form) {
    await createTask(form)
    if (!form.due || formatDateStr(new Date(form.due)) === today) refetchTasks()
    else refetchWeekTasks()
  }

  async function handleUpdateTask(form) {
    await saveTask(editingTask.id, form)
    refetchTasks()
    refetchWeekTasks()
  }

  async function handleDeleteTask() {
    await removeTask(editingTask.id)
    refetchTasks()
    refetchWeekTasks()
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, paddingTop: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
        <h1 style={{ fontSize: 20, fontWeight: 600, letterSpacing: '-0.02em' }}>Home</h1>
        <button
          onClick={() => setShowForm(true)}
          aria-label="New task"
          style={{
            width: 32,
            height: 32,
            borderRadius: 10,
            border: 'none',
            background: 'var(--accent)',
            color: '#fff',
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

      <NoteOfTheDay />

      <Card to="/tasks" label="Today's tasks">
        {tasksLoading ? (
          <Loading />
        ) : (
          <p style={{ fontSize: 26, fontWeight: 600 }}>
            {doneCount}<span style={{ color: 'var(--muted)', fontSize: 16, fontWeight: 400 }}> / {totalCount} done</span>
          </p>
        )}
      </Card>

      <TaskList
        tasks={weekTasks}
        loading={weekTasksLoading}
        toggle={toggleWeekTask}
        onEdit={setEditingTask}
        title="This week"
        emptyLabel="No upcoming tasks this week"
      />

      <SectionCard to="/habits" label="Habit streaks">
        {habitsLoading ? (
          <Loading />
        ) : habits.length === 0 ? (
          <p style={{ fontSize: 13, color: 'var(--muted)' }}>No habits yet</p>
        ) : (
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
                    transition: 'all 150ms var(--ease-out)',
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
        )}
      </SectionCard>

      {gymHabit && (
        <Card to="/habits" label="Gym this week">
          {gymLoading ? (
            <Loading />
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <p style={{ fontSize: 26, fontWeight: 600 }}>
                {gymThisWeek}<span style={{ color: 'var(--muted)', fontSize: 16, fontWeight: 400 }}> / 7 days</span>
              </p>
              <Dumbbell size={20} color="var(--muted)" />
            </div>
          )}
        </Card>
      )}

      <Card to="/progress" label="Task progress">
        {chartLoading ? <Loading /> : <LineChart data={weekData} compact />}
      </Card>

      {showForm && (
        <AddTaskForm
          defaultDate={today}
          onSubmit={handleCreateTask}
          onClose={() => setShowForm(false)}
        />
      )}

      {editingTask && (
        <AddTaskForm
          initialTask={editingTask}
          onSubmit={handleUpdateTask}
          onDelete={handleDeleteTask}
          onClose={() => setEditingTask(null)}
        />
      )}
    </div>
  )
}

function Card({ to, label, children }) {
  return (
    <Link
      to={to}
      style={{
        display: 'block',
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 16,
        padding: 16,
        textDecoration: 'none',
        color: 'inherit',
        transition: 'border-color 150ms var(--ease-out)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--muted)', letterSpacing: '0.07em', textTransform: 'uppercase' }}>
          {label}
        </span>
        <ChevronRight size={14} color="var(--muted)" />
      </div>
      {children}
    </Link>
  )
}

function SectionCard({ to, label, children }) {
  return (
    <div style={{
      background: 'var(--surface)',
      border: '1px solid var(--border)',
      borderRadius: 16,
      padding: 16,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--muted)', letterSpacing: '0.07em', textTransform: 'uppercase' }}>
          {label}
        </span>
        <Link to={to} style={{ display: 'flex', color: 'var(--muted)' }}>
          <ChevronRight size={14} />
        </Link>
      </div>
      {children}
    </div>
  )
}

function Loading() {
  return <p style={{ fontSize: 13, color: 'var(--muted)' }}>Loading...</p>
}
