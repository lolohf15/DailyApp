import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { X, CheckCircle2 } from 'lucide-react'
import HabitGrid from '../components/HabitGrid'
import TaskList from '../components/TaskList'
import { useTasksForDate } from '../hooks/useTasks'
import { useHabits } from '../hooks/useHabits'
import { useNote } from '../hooks/useNotes'
import { todayStr } from '../lib/date'

export default function CheckinPage() {
  const navigate = useNavigate()
  const today = todayStr()
  const { tasks, loading: tasksLoading, toggle: toggleTask } = useTasksForDate(today)
  const { habits, loading: habitsLoading, toggle: toggleHabit, isDoneOnViewedDate } = useHabits(today, true)
  const { note, loading: noteLoading, save: saveNote } = useNote(today)

  const [changed, setChanged] = useState(null) // null | true | false
  const [noteText, setNoteText] = useState('')
  const [noteInitialized, setNoteInitialized] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (changed === true && !noteInitialized && !noteLoading) {
      setNoteText(note?.content || '')
      setNoteInitialized(true)
    }
  }, [changed, noteInitialized, noteLoading, note])

  const doneTasks = tasks.filter(t => t.status === 'Hecho')
  const pendingTasks = tasks.filter(t => t.status !== 'Hecho')

  const dateLabel = new Date().toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long' })

  async function handleSaveNote() {
    setSaving(true)
    try {
      await saveNote(noteText)
      setSaved(true)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, paddingTop: 20 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 600, letterSpacing: '-0.02em' }}>Daily check-in</h1>
          <p style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>{dateLabel}</p>
        </div>
        <button
          onClick={() => navigate('/')}
          aria-label="Close"
          className="press"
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
          <X size={16} />
        </button>
      </div>

      <HabitGrid
        habits={habits}
        loading={habitsLoading}
        toggle={toggleHabit}
        isDoneOnViewedDate={isDoneOnViewedDate}
        isToday={true}
      />

      <TaskList
        tasks={doneTasks}
        loading={tasksLoading}
        toggle={toggleTask}
        title="Advanced today"
        emptyLabel="Nothing marked done today"
      />

      <TaskList
        tasks={pendingTasks}
        loading={tasksLoading}
        toggle={toggleTask}
        title="Not yet"
        emptyLabel="Everything's done"
      />

      <div style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 16,
        padding: 16,
      }}>
        <p style={{ fontSize: 14, fontWeight: 500, marginBottom: 12 }}>Did anything change with your tasks today?</p>

        <div style={{ display: 'flex', gap: 8 }}>
          <YesNoButton active={changed === true} onClick={() => setChanged(true)}>Yes</YesNoButton>
          <YesNoButton active={changed === false} onClick={() => setChanged(false)}>No</YesNoButton>
        </div>

        {changed === false && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 14 }}>
            <CheckCircle2 size={16} color="var(--success)" />
            <p style={{ fontSize: 13, color: 'var(--muted)' }}>You're all set for today.</p>
          </div>
        )}

        {changed === true && (
          <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <textarea
              value={noteText}
              onChange={e => { setNoteText(e.target.value); setSaved(false) }}
              placeholder="What changed?"
              rows={5}
              style={{
                background: 'var(--surface-alt)',
                border: '1px solid var(--border)',
                borderRadius: 10,
                padding: '11px 14px',
                color: 'var(--text)',
                fontSize: 14,
                outline: 'none',
                width: '100%',
                fontFamily: 'inherit',
                resize: 'vertical',
                lineHeight: 1.5,
              }}
            />
            <button
              onClick={handleSaveNote}
              disabled={saving}
              style={{
                background: 'var(--accent)',
                border: 'none',
                borderRadius: 10,
                padding: '12px 14px',
                color: 'var(--bg)',
                fontSize: 14,
                fontWeight: 500,
                cursor: 'pointer',
              }}
            >
              {saving ? 'Saving...' : saved ? 'Saved' : 'Save note'}
            </button>
            {saved && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckCircle2 size={16} color="var(--success)" />
                <p style={{ fontSize: 13, color: 'var(--muted)' }}>You're all set for today.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function YesNoButton({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      style={{
        flex: 1,
        background: active ? 'var(--accent)' : 'var(--surface-alt)',
        border: active ? 'none' : '1px solid var(--border)',
        borderRadius: 10,
        padding: '10px 14px',
        color: active ? 'var(--bg)' : 'var(--text)',
        fontSize: 13,
        fontWeight: 500,
        cursor: 'pointer',
      }}
    >
      {children}
    </button>
  )
}
