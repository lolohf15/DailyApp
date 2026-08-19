import { useState, useMemo } from 'react'
import { useAllTasks, useUpdateTask, useDeleteTask } from '../hooks/useTasks'
import TaskList from './TaskList'
import AddTaskForm from './AddTaskForm'
import { STATUSES, TAGS, statusLabel, tagLabel } from '../lib/labels'
import { formatDateStr } from '../lib/date'

export default function TaskHistory() {
  const { tasks, loading, toggle, refetch } = useAllTasks()
  const { save: saveTask } = useUpdateTask()
  const { remove: removeTask } = useDeleteTask()
  const [editingTask, setEditingTask] = useState(null)
  const [status, setStatus] = useState('')
  const [tag, setTag] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')

  const filtered = useMemo(() => {
    return tasks.filter(t => {
      const taskStatus = t.status || 'Pendiente'
      const taskTag = t.tag || ''
      const due = t.due ? formatDateStr(new Date(t.due)) : ''

      if (status && taskStatus !== status) return false
      if (tag && taskTag !== tag) return false
      if (from && (!due || due < from)) return false
      if (to && (!due || due > to)) return false
      return true
    })
  }, [tasks, status, tag, from, to])

  async function handleUpdateTask(form) {
    await saveTask(editingTask.id, form)
    refetch()
  }

  async function handleDeleteTask() {
    await removeTask(editingTask.id)
    refetch()
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', gap: 8 }}>
        <select value={status} onChange={e => setStatus(e.target.value)} style={selectStyle}>
          <option value="">All statuses</option>
          {STATUSES.map(s => <option key={s} value={s}>{statusLabel(s)}</option>)}
        </select>
        <select value={tag} onChange={e => setTag(e.target.value)} style={selectStyle}>
          <option value="">All tags</option>
          {TAGS.map(t => <option key={t} value={t}>{tagLabel(t)}</option>)}
        </select>
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        <input type="date" value={from} onChange={e => setFrom(e.target.value)} style={selectStyle} aria-label="From date" />
        <input type="date" value={to} onChange={e => setTo(e.target.value)} style={selectStyle} aria-label="To date" />
      </div>

      <TaskList
        tasks={filtered}
        loading={loading}
        toggle={toggle}
        onEdit={setEditingTask}
        title="Results"
        emptyLabel="No tasks match these filters"
      />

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

const selectStyle = {
  flex: 1,
  background: 'var(--surface-alt)',
  border: '1px solid var(--border)',
  borderRadius: 10,
  padding: '9px 10px',
  color: 'var(--text)',
  fontSize: 13,
  outline: 'none',
  fontFamily: 'inherit',
}
