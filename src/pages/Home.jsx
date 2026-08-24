import { useState } from 'react'
import { Plus } from 'lucide-react'
import LineChart from '../components/LineChart'
import AddTaskForm from '../components/AddTaskForm'
import NoteOfTheDay from '../components/NoteOfTheDay'
import TaskList from '../components/TaskList'
import HabitStreakList from '../components/HabitStreakList'
import WeeklyHabitCard from '../components/WeeklyHabitCard'
import NotificationSetting from '../components/NotificationSetting'
import { Card, SectionCard, Loading } from '../components/Card'
import { useTasksForDate, useTasksInRange, useCreateTask, useUpdateTask, useDeleteTask } from '../hooks/useTasks'
import { useHabits } from '../hooks/useHabits'
import { useTaskProgress } from '../hooks/useTaskProgress'
import { todayStr, addDays, formatDateStr } from '../lib/date'

function greeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 19) return 'Good afternoon'
  return 'Good evening'
}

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

  const doneCount = tasks.filter(t => t.status === 'Hecho').length
  const totalCount = tasks.length

  const dateLabel = new Date().toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long' })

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

  let i = 0
  const nextDelay = () => `${i++ * 40}ms`

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, paddingTop: 20 }}>
      <div className="stagger-in" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 4, animationDelay: nextDelay() }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 600, letterSpacing: '-0.02em' }}>{greeting()}</h1>
          <p style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>{dateLabel}</p>
        </div>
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

      <div className="stagger-in" style={{ animationDelay: nextDelay() }}>
        <NoteOfTheDay />
      </div>

      <div className="stagger-in" style={{ animationDelay: nextDelay() }}>
        <Card to="/tasks" label="Today's tasks">
          {tasksLoading ? (
            <Loading />
          ) : (
            <p style={{ fontSize: 26, fontWeight: 600 }}>
              {doneCount}<span style={{ color: 'var(--muted)', fontSize: 16, fontWeight: 400 }}> / {totalCount} done</span>
            </p>
          )}
        </Card>
      </div>

      <div className="stagger-in" style={{ animationDelay: nextDelay() }}>
        <TaskList
          tasks={weekTasks}
          loading={weekTasksLoading}
          toggle={toggleWeekTask}
          onEdit={setEditingTask}
          title="This week"
          emptyLabel="No upcoming tasks this week"
        />
      </div>

      <div className="stagger-in" style={{ animationDelay: nextDelay() }}>
        <SectionCard to="/habits" label="Habit streaks">
          <HabitStreakList
            habits={habits}
            loading={habitsLoading}
            isDoneOnViewedDate={isDoneOnViewedDate}
            toggleHabit={toggleHabit}
          />
        </SectionCard>
      </div>

      {!habitsLoading && habits.length > 0 && (
        <div className="stagger-in" style={{ animationDelay: nextDelay() }}>
          <WeeklyHabitCard habits={habits} />
        </div>
      )}

      <div className="stagger-in" style={{ animationDelay: nextDelay() }}>
        <Card to="/history" label="Task progress">
          {chartLoading ? <Loading /> : <LineChart data={weekData} compact />}
        </Card>
      </div>

      <div className="stagger-in" style={{ animationDelay: nextDelay() }}>
        <NotificationSetting />
      </div>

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
