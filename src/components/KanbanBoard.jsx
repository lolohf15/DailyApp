import { useEffect, useState } from 'react'
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  useDroppable,
  closestCorners,
} from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy, useSortable, arrayMove } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useAllTasks } from '../hooks/useTasks'
import { statusLabel, tagLabel } from '../lib/labels'

const COLUMNS = [
  { name: 'Pendiente', color: 'var(--muted)' },
  { name: 'En curso', color: 'var(--accent)' },
  { name: 'Hecho', color: 'var(--success)' },
]

const ACTIVATION_CONSTRAINT = { delay: 150, tolerance: 8 }

export default function KanbanBoard({ onEdit }) {
  const { tasks, loading, changeStatus } = useAllTasks()
  const [columns, setColumns] = useState(() => Object.fromEntries(COLUMNS.map(c => [c.name, []])))
  const [activeId, setActiveId] = useState(null)

  useEffect(() => {
    const next = Object.fromEntries(COLUMNS.map(c => [c.name, []]))
    for (const t of tasks) {
      const status = COLUMNS.some(c => c.name === t.status) ? t.status : 'Pendiente'
      next[status].push(t.id)
    }
    setColumns(next)
  }, [tasks])

  const tasksById = Object.fromEntries(tasks.map(t => [t.id, t]))

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: ACTIVATION_CONSTRAINT }),
    useSensor(TouchSensor, { activationConstraint: ACTIVATION_CONSTRAINT }),
  )

  function findContainer(id) {
    if (id in columns) return id
    return COLUMNS.find(c => columns[c.name]?.includes(id))?.name
  }

  function handleDragStart(event) {
    setActiveId(event.active.id)
  }

  function handleDragOver(event) {
    const { active, over } = event
    if (!over) return

    const activeContainer = findContainer(active.id)
    const overContainer = findContainer(over.id)
    if (!activeContainer || !overContainer || activeContainer === overContainer) return

    setColumns(prev => {
      const activeItems = prev[activeContainer]
      const overItems = prev[overContainer]
      const overIndex = overItems.indexOf(over.id)
      const newIndex = over.id in prev ? overItems.length : (overIndex >= 0 ? overIndex : overItems.length)

      return {
        ...prev,
        [activeContainer]: activeItems.filter(id => id !== active.id),
        [overContainer]: [
          ...overItems.slice(0, newIndex),
          active.id,
          ...overItems.slice(newIndex),
        ],
      }
    })
  }

  function handleDragEnd(event) {
    const { active, over } = event
    setActiveId(null)
    if (!over) return

    const activeContainer = findContainer(active.id)
    const overContainer = findContainer(over.id)

    if (activeContainer && overContainer && activeContainer === overContainer) {
      const items = columns[activeContainer]
      const activeIndex = items.indexOf(active.id)
      const overIndex = items.indexOf(over.id)
      if (activeIndex !== overIndex && overIndex >= 0) {
        setColumns(prev => ({ ...prev, [activeContainer]: arrayMove(prev[activeContainer], activeIndex, overIndex) }))
      }
    }

    const originalTask = tasksById[active.id]
    if (originalTask && activeContainer && activeContainer !== originalTask.status) {
      changeStatus(active.id, activeContainer)
    }
  }

  if (loading) {
    return <p style={{ color: 'var(--muted)', fontSize: 13, paddingTop: 24 }}>Loading...</p>
  }

  const activeTask = activeId ? tasksById[activeId] : null

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setActiveId(null)}
    >
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: 10,
        alignItems: 'start',
      }}>
        {COLUMNS.map(col => {
          const ids = columns[col.name] || []
          return (
            <Column key={col.name} col={col} ids={ids} tasksById={tasksById} onEdit={onEdit} />
          )
        })}
      </div>

      <DragOverlay>
        {activeTask ? (
          <CardBody
            task={activeTask}
            color={COLUMNS.find(c => c.name === activeTask.status)?.color}
            floating
          />
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}

function Column({ col, ids, tasksById, onEdit }) {
  const { setNodeRef } = useDroppable({ id: col.name })

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 8 }}>
        <div style={{ width: 6, height: 6, borderRadius: '50%', background: col.color, flexShrink: 0 }} />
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
          {ids.length}
        </span>
      </div>

      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        <div ref={setNodeRef} style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
          minHeight: 40,
          borderRadius: 12,
        }}>
          {ids.map(id => {
            const task = tasksById[id]
            if (!task) return null
            return <SortableCard key={id} task={task} color={col.color} onEdit={onEdit} />
          })}

          {ids.length === 0 && (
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
      </SortableContext>
    </div>
  )
}

function SortableCard({ task, color, onEdit }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.3 : 1,
    touchAction: 'manipulation',
  }

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners} onClick={() => onEdit && onEdit(task)}>
      <CardBody task={task} color={color} />
    </div>
  )
}

function CardBody({ task, color, floating }) {
  const name = task.name || ''
  const tag = task.tag
  const due = task.due

  return (
    <div style={{
      background: 'var(--surface)',
      border: `1px solid ${floating ? color || 'var(--border)' : 'var(--border)'}`,
      borderRadius: 10,
      padding: '9px 10px',
      cursor: 'grab',
      userSelect: 'none',
      WebkitUserSelect: 'none',
      ...(floating ? {
        width: 'min(85vw, 200px)',
        boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
        transform: 'scale(1.03)',
      } : {}),
    }}>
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
}
