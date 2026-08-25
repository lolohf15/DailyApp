import { useState } from 'react'
import { X, Trash2 } from 'lucide-react'
import { STATUSES, TAGS, statusLabel, tagLabel } from '../lib/labels'

function localDateAndTime(due) {
  if (!due) return ['', '']
  const d = new Date(due)
  const date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  const isMidnight = d.getHours() === 0 && d.getMinutes() === 0
  const time = isMidnight ? '' : `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
  return [date, time]
}

export default function AddTaskForm({ defaultDate, initialTask, onSubmit, onDelete, onClose }) {
  const editing = !!initialTask
  const existingName = initialTask?.name || ''
  const existingTag = initialTask?.tag || ''
  const [existingDueDate, existingDueTime] = localDateAndTime(initialTask?.due)
  const existingStatus = initialTask?.status || 'Pendiente'

  const [name, setName] = useState(existingName)
  const [tag, setTag] = useState(existingTag)
  const [due, setDue] = useState(existingDueDate || defaultDate || '')
  const [dueTime, setDueTime] = useState(existingDueTime ? existingDueTime.slice(0, 5) : '')
  const [status, setStatus] = useState(existingStatus)
  const [submitting, setSubmitting] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const [error, setError] = useState(null)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!name.trim()) return
    setSubmitting(true)
    setError(null)
    try {
      const dueValue = due ? new Date(`${due}T${dueTime || '00:00'}:00`).toISOString() : null
      await onSubmit({ name: name.trim(), tag: tag || null, due: dueValue, status })
      onClose()
    } catch (err) {
      setError(editing ? 'Could not save changes' : 'Could not create task')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete() {
    if (!confirmingDelete) {
      setConfirmingDelete(true)
      return
    }
    setDeleting(true)
    setError(null)
    try {
      await onDelete()
      onClose()
    } catch (err) {
      setError('Could not delete task')
      setDeleting(false)
    }
  }

  return (
    <div
        onClick={onClose}
        className="sheet-backdrop"
        style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.6)',
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        zIndex: 200,
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        className="sheet"
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderBottom: 'none',
          borderRadius: '20px 20px 0 0',
          padding: '20px 20px calc(20px + env(safe-area-inset-bottom, 0px))',
          width: '100%',
          maxWidth: 480,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
          <h2 style={{ fontSize: 16, fontWeight: 600 }}>{editing ? 'Edit task' : 'New task'}</h2>
          <button
            onClick={onClose}
            aria-label="Close"
            style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', padding: 4 }}
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <input
            type="text"
            placeholder="Task name"
            value={name}
            onChange={e => setName(e.target.value)}
            autoFocus
            required
            style={inputStyle}
          />

          <div style={{ display: 'flex', gap: 10 }}>
            <select value={tag} onChange={e => setTag(e.target.value)} style={{ ...inputStyle, flex: 1 }}>
              <option value="">No tag</option>
              {TAGS.map(t => <option key={t} value={t}>{tagLabel(t)}</option>)}
            </select>
            <select value={status} onChange={e => setStatus(e.target.value)} style={{ ...inputStyle, flex: 1 }}>
              {STATUSES.map(s => <option key={s} value={s}>{statusLabel(s)}</option>)}
            </select>
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <input
              type="date"
              value={due}
              onChange={e => setDue(e.target.value)}
              style={{ ...inputStyle, flex: 1 }}
            />
            <input
              type="time"
              value={dueTime}
              onChange={e => setDueTime(e.target.value)}
              disabled={!due}
              style={{ ...inputStyle, flex: 1, opacity: due ? 1 : 0.5 }}
            />
          </div>

          {error && (
            <p style={{ fontSize: 13, color: '#ff6b6b', padding: '8px 12px', background: 'rgba(255,107,107,0.08)', borderRadius: 8 }}>
              {error}
            </p>
          )}

          <button type="submit" disabled={submitting || !name.trim()} style={buttonStyle}>
            {submitting ? (editing ? 'Saving...' : 'Creating...') : (editing ? 'Save changes' : 'Create task')}
          </button>

          {editing && onDelete && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting}
              style={deleteButtonStyle(confirmingDelete)}
            >
              <Trash2 size={14} />
              {deleting ? 'Deleting...' : confirmingDelete ? 'Tap again to confirm' : 'Delete task'}
            </button>
          )}
        </form>
      </div>
    </div>
  )
}

const inputStyle = {
  background: 'var(--surface-alt)',
  border: '1px solid var(--border)',
  borderRadius: 10,
  padding: '11px 14px',
  color: 'var(--text)',
  fontSize: 14,
  outline: 'none',
  width: '100%',
  fontFamily: 'inherit',
}

const buttonStyle = {
  background: 'var(--accent)',
  border: 'none',
  borderRadius: 10,
  padding: '12px 14px',
  color: 'var(--bg)',
  fontSize: 14,
  fontWeight: 500,
  cursor: 'pointer',
  marginTop: 4,
  transition: 'opacity 0.15s',
}

function deleteButtonStyle(confirming) {
  return {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    background: confirming ? 'rgba(255,107,107,0.15)' : 'none',
    border: `1px solid ${confirming ? '#ff6b6b' : 'var(--border)'}`,
    borderRadius: 10,
    padding: '10px 14px',
    color: confirming ? '#ff6b6b' : 'var(--muted)',
    fontSize: 13,
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 150ms var(--ease-out)',
  }
}
