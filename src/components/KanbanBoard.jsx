import { useAllTasks } from '../hooks/useTasks'
import { statusLabel, tagLabel } from '../lib/labels'

const COLUMNS = [
  { name: 'Pendiente', color: 'var(--muted)' },
  { name: 'En curso', color: 'var(--accent)' },
  { name: 'Hecho', color: 'var(--success)' },
]

export default function KanbanBoard({ onEdit }) {
  const { tasks, loading } = useAllTasks()

  const columns = COLUMNS.map(col => ({
    ...col,
    tasks: tasks.filter(t => (t.status || 'Pendiente') === col.name),
  }))

  if (loading) {
    return <p style={{ color: 'var(--muted)', fontSize: 13, paddingTop: 24 }}>Loading...</p>
  }

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(3, 1fr)',
      gap: 10,
      alignItems: 'start',
    }}>
      {columns.map(col => (
        <div key={col.name}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            marginBottom: 8,
          }}>
            <div style={{
              width: 6,
              height: 6,
              borderRadius: '50%',
              background: col.color,
              flexShrink: 0,
            }} />
            <span style={{
              fontSize: 10,
              fontWeight: 600,
              color: 'var(--muted)',
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              flex: 1,
              overflow: 'hidden',
              whiteSpace: 'nowrap',
              textOverflow: 'ellipsis',
            }}>
              {statusLabel(col.name)}
            </span>
            <span style={{
              fontSize: 10,
              color: 'var(--muted)',
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 5,
              padding: '1px 5px',
              flexShrink: 0,
            }}>
              {col.tasks.length}
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {col.tasks.map(task => {
              const name = task.name || ''
              const tag = task.tag
              const due = task.due

              return (
                <div
                  key={task.id}
                  onClick={() => onEdit && onEdit(task)}
                  style={{
                    background: 'var(--surface)',
                    border: '1px solid var(--border)',
                    borderRadius: 10,
                    padding: '9px 10px',
                    cursor: onEdit ? 'pointer' : 'default',
                  }}
                >
                  <p style={{
                    fontSize: 12,
                    lineHeight: 1.4,
                    color: 'var(--text)',
                    marginBottom: tag || due ? 6 : 0,
                    wordBreak: 'break-word',
                  }}>
                    {name}
                  </p>

                  <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                    {tag && (
                      <span style={{
                        fontSize: 10,
                        color: 'var(--muted)',
                        background: 'var(--surface-alt)',
                        borderRadius: 4,
                        padding: '1px 5px',
                      }}>
                        {tagLabel(tag)}
                      </span>
                    )}
                    {due && (
                      <span style={{ fontSize: 10, color: 'var(--muted)' }}>
                        {new Date(due).toLocaleDateString('en', { day: 'numeric', month: 'short' })}
                      </span>
                    )}
                  </div>
                </div>
              )
            })}

            {col.tasks.length === 0 && (
              <div style={{
                borderRadius: 10,
                border: '1px dashed var(--border)',
                padding: '16px 10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                <span style={{ fontSize: 11, color: 'var(--border)' }}>—</span>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
