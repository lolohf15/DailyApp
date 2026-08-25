import { useState } from 'react'
import { Plus, CalendarRange } from 'lucide-react'
import DateNav from './DateNav'
import DayRail from './DayRail'
import TaskList from './TaskList'
import HabitGrid from './HabitGrid'
import AddTaskForm from './AddTaskForm'
import MonthCalendarModal from './MonthCalendarModal'
import { useTasksForDate, useTasksWithoutDueDate, useCreateTask, useUpdateTask, useDeleteTask } from '../hooks/useTasks'
import { useHabits } from '../hooks/useHabits'
import { todayStr, addDays, parseDateStr } from '../lib/date'

export default function TodayView() {
  const [selectedDate, setSelectedDate] = useState(todayStr())
  const [showForm, setShowForm] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [showMonthCalendar, setShowMonthCalendar] = useState(false)
  const isToday = selectedDate === todayStr()

  const rawLabel = parseDateStr(selectedDate).toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long' })
  const label = rawLabel.charAt(0).toUpperCase() + rawLabel.slice(1)

  const { tasks: dayTasks, loading: dayTasksLoading, toggle: toggleDayTask, refetch: refetchDayTasks } = useTasksForDate(selectedDate)
  const { tasks: noDueTasks, loading: noDueLoading, toggle: toggleNoDueTask, refetch: refetchNoDue } = useTasksWithoutDueDate()
  const { habits, loading: habitsLoading, toggle: toggleHabit, isDoneOnViewedDate } = useHabits(selectedDate, isToday)
  const { create: createTask } = useCreateTask()
  const { save: saveTask } = useUpdateTask()
  const { remove: removeTask } = useDeleteTask()

  async function handleCreateTask(form) {
    await createTask(form)
    if (!form.due) {
      refetchNoDue()
    } else if (form.due.split('T')[0] === selectedDate) {
      refetchDayTasks()
    }
  }

  async function handleUpdateTask(form) {
    await saveTask(editingTask.id, form)
    refetchDayTasks()
    refetchNoDue()
  }

  async function handleDeleteTask() {
    await removeTask(editingTask.id)
    refetchDayTasks()
    refetchNoDue()
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ flex: 1 }}>
          <DateNav
            label={label}
            isToday={isToday}
            onPrev={() => setSelectedDate(d => addDays(d, -1))}
            onNext={() => setSelectedDate(d => addDays(d, 1))}
            onToday={() => setSelectedDate(todayStr())}
          />
        </div>
        <button
          onClick={() => setShowMonthCalendar(true)}
          aria-label="Open month calendar"
          style={{
            width: 32,
            height: 32,
            borderRadius: 10,
            border: '1px solid var(--border)',
            background: 'var(--surface-alt)',
            color: 'var(--text)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            flexShrink: 0,
          }}
        >
          <CalendarRange size={16} />
        </button>
        <button
          onClick={() => setShowForm(true)}
          aria-label="New task"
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

      <DayRail tasks={dayTasks} dateStr={selectedDate} isToday={isToday} onEditTask={setEditingTask} />
      <TaskList tasks={dayTasks} loading={dayTasksLoading} toggle={toggleDayTask} onEdit={setEditingTask} title="Tasks" emptyLabel="No tasks for this day" />
      <TaskList tasks={noDueTasks} loading={noDueLoading} toggle={toggleNoDueTask} onEdit={setEditingTask} title="No date" emptyLabel="No undated tasks" />
      <HabitGrid habits={habits} loading={habitsLoading} toggle={toggleHabit} isDoneOnViewedDate={isDoneOnViewedDate} isToday={isToday} />

      {showForm && (
        <AddTaskForm
          defaultDate={selectedDate}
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

      {showMonthCalendar && (
        <MonthCalendarModal
          initialDateStr={selectedDate}
          onSelectDate={setSelectedDate}
          onClose={() => setShowMonthCalendar(false)}
        />
      )}
    </div>
  )
}
