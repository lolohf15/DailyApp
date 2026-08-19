import { useState } from 'react'
import SegmentedControl from '../components/SegmentedControl'
import TodayView from '../components/TodayView'
import KanbanBoard from '../components/KanbanBoard'
import TaskHistory from '../components/TaskHistory'
import AddTaskForm from '../components/AddTaskForm'
import { useUpdateTask, useDeleteTask, useAllTasks } from '../hooks/useTasks'

const VIEWS = [
  { value: 'today', label: 'Today' },
  { value: 'board', label: 'Board' },
  { value: 'history', label: 'History' },
]

export default function TasksPage() {
  const [view, setView] = useState('today')
  const [editingTask, setEditingTask] = useState(null)
  const { save: saveTask } = useUpdateTask()
  const { remove: removeTask } = useDeleteTask()
  const { refetch: refetchAll } = useAllTasks()

  async function handleUpdateTask(form) {
    await saveTask(editingTask.id, form)
    refetchAll()
  }

  async function handleDeleteTask() {
    await removeTask(editingTask.id)
    refetchAll()
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, paddingTop: 20 }}>
      <SegmentedControl options={VIEWS} value={view} onChange={setView} />

      {view === 'today' && <TodayView />}
      {view === 'board' && <KanbanBoard onEdit={setEditingTask} />}
      {view === 'history' && <TaskHistory />}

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
