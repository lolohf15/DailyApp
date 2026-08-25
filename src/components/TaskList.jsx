import { Check, ListChecks } from 'lucide-react'
import { tagLabel } from '../lib/labels'
import { hasDueTime } from '../lib/date'

export default function TaskList({ tasks, loading, toggle, onEdit, title = 'Tasks', emptyLabel = 'No tasks for today' }) {
  return (
    <div>
      <SectionHeader icon={<ListChecks size={15} />} label={title} />

      <div style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 16,
        overflow: 'hidden',
      }}>
        {loading && <Empty>Loading...</Empty>}
        {!loading && tasks.length === 0 && <Empty>{emptyLabel}</Empty>}

        {tasks.map((task, i) => {
          const name = task.name || ''
          const status = task.status || 'Pendiente'
          const done = status === 'Hecho'
          const tag = task.tag
          const due = task.due

          return (
            <div
              key={task.id}
              onClick={() => onEdit && onEdit(task)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '13px 16px',
                borderBottom: i < tasks.length - 1 ? '1px solid var(--border)' : 'none',
                cursor: onEdit ? 'pointer' : 'default',
              }}
            >
              <CheckBox checked={done} onClick={e => { e.stopPropagation(); toggle(task.id, status) }} />

              <span style={{
                flex: 1,
                fontSize: 14,
                lineHeight: 1.4,
                color: done ? 'var(--muted)' : 'var(--text)',
                textDecoration: done ? 'line-through' : 'none',
                transition: 'color 0.15s',
              }}>
                {name}
              </span>

              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                {hasDueTime(due) && (
                  <span style={{ fontSize: 11, color: 'var(--muted)', fontVariantNumeric: 'tabular-nums' }}>
                    {new Date(due).toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                )}
                {tag && (
                  <span style={{
                    fontSize: 11,
                    color: 'var(--muted)',
                    background: 'var(--surface-alt)',
                    border: '1px solid var(--border)',
                    borderRadius: 5,
                    padding: '2px 7px',
                  }}>
                    {tagLabel(tag)}
                  </span>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function CheckBox({ checked, onClick }) {
  return (
    <button
      onClick={onClick}
      aria-label={checked ? 'Mark as not done' : 'Mark as done'}
      className="press tap-target"
      style={{
        width: 22,
        height: 22,
        borderRadius: 6,
        border: `1.5px solid ${checked ? 'var(--accent)' : 'var(--border)'}`,
        background: checked ? 'var(--accent)' : 'transparent',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        flexShrink: 0,
        transition: 'border-color 150ms ease, background-color 150ms ease, transform 120ms var(--ease-out)',
        padding: 0,
      }}
    >
      {checked && <Check size={12} color="var(--bg)" strokeWidth={2.5} />}
    </button>
  )
}

function SectionHeader({ icon, label }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 10, paddingLeft: 2 }}>
      <span style={{ color: 'var(--muted)' }}>{icon}</span>
      <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--muted)', letterSpacing: '0.07em', textTransform: 'uppercase' }}>
        {label}
      </span>
    </div>
  )
}

function Empty({ children }) {
  return (
    <div style={{ padding: '16px', color: 'var(--muted)', fontSize: 13 }}>{children}</div>
  )
}
