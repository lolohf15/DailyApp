import { useState } from 'react'
import { NotebookPen, History } from 'lucide-react'
import NoteForm from './NoteForm'
import NoteHistory from './NoteHistory'
import { useNote } from '../hooks/useNotes'
import { todayStr } from '../lib/date'

export default function NoteOfTheDay() {
  const today = todayStr()
  const { note, loading, save } = useNote(today)
  const [showForm, setShowForm] = useState(false)
  const [showHistory, setShowHistory] = useState(false)

  const text = note?.content || ''

  return (
    <div style={{
      background: 'var(--surface)',
      border: '1px solid var(--border)',
      borderRadius: 16,
      padding: 16,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--muted)', letterSpacing: '0.07em', textTransform: 'uppercase' }}>
          Note of the Day
        </span>
        <button
          onClick={() => setShowHistory(true)}
          aria-label="View past notes"
          style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', display: 'flex', padding: 2 }}
        >
          <History size={15} />
        </button>
      </div>

      <button
        onClick={() => setShowForm(true)}
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: 10,
          background: 'none',
          border: 'none',
          padding: 0,
          width: '100%',
          textAlign: 'left',
          cursor: 'pointer',
        }}
      >
        <NotebookPen size={16} color="var(--muted)" style={{ marginTop: 2, flexShrink: 0 }} />
        {loading ? (
          <p style={{ fontSize: 13, color: 'var(--muted)' }}>Loading...</p>
        ) : text ? (
          <p style={{ fontSize: 14, color: 'var(--text)', lineHeight: 1.4 }}>{text}</p>
        ) : (
          <p style={{ fontSize: 14, color: 'var(--muted)' }}>Tap to write today's note</p>
        )}
      </button>

      {showForm && (
        <NoteForm
          dateStr={today}
          initialContent={text}
          onSubmit={save}
          onClose={() => setShowForm(false)}
        />
      )}

      {showHistory && (
        <NoteHistory onClose={() => setShowHistory(false)} />
      )}
    </div>
  )
}
