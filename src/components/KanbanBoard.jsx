import { useCallback, useEffect, useRef, useState } from 'react'
import { useAllTasks } from '../hooks/useTasks'
import { statusLabel, tagLabel } from '../lib/labels'

const COLUMNS = [
  { name: 'Pendiente', color: 'var(--muted)' },
  { name: 'En curso', color: 'var(--accent)' },
  { name: 'Hecho', color: 'var(--success)' },
]

const LONG_PRESS_MS = 160
const MOVE_CANCEL_PX = 10

export default function KanbanBoard({ onEdit }) {
  const { tasks, loading, changeStatus } = useAllTasks()
  const columnRefs = useRef({})
  const gestureRef = useRef(null)
  const [drag, setDrag] = useState(null)

  const columns = COLUMNS.map(col => ({
    ...col,
    tasks: tasks.filter(t => (t.status || 'Pendiente') === col.name),
  }))

  useEffect(() => {
    document.body.style.touchAction = drag ? 'none' : ''
    return () => { document.body.style.touchAction = '' }
  }, [drag])

  const columnAt = useCallback((clientX) => {
    for (const col of COLUMNS) {
      const el = columnRefs.current[col.name]
      if (!el) continue
      const rect = el.getBoundingClientRect()
      if (clientX >= rect.left && clientX <= rect.right) return col.name
    }
    return null
  }, [])

  function handlePointerDown(e, task) {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    const targetEl = e.currentTarget
    const cardRect = targetEl.getBoundingClientRect()
    targetEl.setPointerCapture?.(e.pointerId)

    const state = {
      task,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      offsetX: e.clientX - cardRect.left,
      offsetY: e.clientY - cardRect.top,
      width: cardRect.width,
      dragging: false,
      timer: null,
    }
    state.timer = setTimeout(() => {
      if (gestureRef.current !== state) return
      state.dragging = true
      setDrag({
        taskId: task.id,
        x: state.startX - state.offsetX,
        y: state.startY - state.offsetY,
        width: state.width,
        overStatus: task.status,
      })
    }, LONG_PRESS_MS)
    gestureRef.current = state
  }

  function handlePointerMove(e) {
    const state = gestureRef.current
    if (!state || state.pointerId !== e.pointerId) return

    if (!state.dragging) {
      const dx = e.clientX - state.startX
      const dy = e.clientY - state.startY
      if (Math.hypot(dx, dy) > MOVE_CANCEL_PX) {
        clearTimeout(state.timer)
        gestureRef.current = null
      }
      return
    }

    e.preventDefault()
    setDrag({
      taskId: state.task.id,
      x: e.clientX - state.offsetX,
      y: e.clientY - state.offsetY,
      width: state.width,
      overStatus: columnAt(e.clientX) || state.task.status,
    })
  }

  function handlePointerUp(e) {
    const state = gestureRef.current
    if (!state || state.pointerId !== e.pointerId) return

    if (state.dragging) {
      const overStatus = columnAt(e.clientX)
      if (overStatus && overStatus !== state.task.status) {
        changeStatus(state.task.id, overStatus)
      }
    } else {
      clearTimeout(state.timer)
      onEdit && onEdit(state.task)
    }
    gestureRef.current = null
    setDrag(null)
  }

  function handlePointerCancel(e) {
    const state = gestureRef.current
    if (!state || state.pointerId !== e.pointerId) return
    clearTimeout(state.timer)
    gestureRef.current = null
    setDrag(null)
  }

  if (loading) {
    return <p style={{ color: 'var(--muted)', fontSize: 13, paddingTop: 24 }}>Loading...</p>
  }

  const draggedTask = drag ? tasks.find(t => t.id === drag.taskId) : null

  return (
    <>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: 10,
        alignItems: 'start',
      }}>
        {columns.map(col => {
          const isDropTarget = drag && drag.overStatus === col.name && drag.overStatus !== draggedTask?.status
          return (
            <div key={col.name} ref={el => { columnRefs.current[col.name] = el }}>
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

              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
                minHeight: 40,
                borderRadius: 12,
                outline: isDropTarget ? `2px dashed ${col.color}` : '2px dashed transparent',
                outlineOffset: 3,
                transition: 'outline-color 120ms var(--ease-out)',
              }}>
                {col.tasks.map(task => {
                  const name = task.name || ''
                  const tag = task.tag
                  const due = task.due
                  const isDragged = drag?.taskId === task.id

                  return (
                    <div
                      key={task.id}
                      onPointerDown={e => handlePointerDown(e, task)}
                      onPointerMove={handlePointerMove}
                      onPointerUp={handlePointerUp}
                      onPointerCancel={handlePointerCancel}
                      style={{
                        background: 'var(--surface)',
                        border: '1px solid var(--border)',
                        borderRadius: 10,
                        padding: '9px 10px',
                        cursor: onEdit ? 'grab' : 'default',
                        opacity: isDragged ? 0.3 : 1,
                        touchAction: 'pan-y',
                        userSelect: 'none',
                        WebkitUserSelect: 'none',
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
          )
        })}
      </div>

      {drag && draggedTask && (
        <div style={{
          position: 'fixed',
          left: drag.x,
          top: drag.y,
          width: drag.width,
          zIndex: 300,
          pointerEvents: 'none',
          background: 'var(--surface)',
          border: `1px solid ${COLUMNS.find(c => c.name === drag.overStatus)?.color || 'var(--border)'}`,
          borderRadius: 10,
          padding: '9px 10px',
          boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
          transform: 'scale(1.03)',
        }}>
          <p style={{
            fontSize: 12,
            lineHeight: 1.4,
            color: 'var(--text)',
            wordBreak: 'break-word',
          }}>
            {draggedTask.name}
          </p>
        </div>
      )}
    </>
  )
}
