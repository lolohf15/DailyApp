import { useState } from 'react'
import NoteForm from './NoteForm'
import { useAllNotes } from '../hooks/useNotes'
import { saveNote } from '../lib/api'
import { parseDateStr } from '../lib/date'

export default function NotesList() {
  const { notes, loading, refetch } = useAllNotes()
  const [editingDate, setEditingDate] = useState(null)

  const editingNote = notes.find(n => n.date === editingDate)

  async function handleSave(content) {
    await saveNote(editingDate, content)
    refetch()
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {loading && <p style={{ fontSize: 13, color: 'var(--muted)' }}>Loading...</p>}
      {!loading && notes.length === 0 && <p style={{ fontSize: 13, color: 'var(--muted)' }}>No notes yet.</p>}
      {notes.map(n => {
        const dateStr = n.date
        const text = n.content || ''
        if (!dateStr) return null
        const label = parseDateStr(dateStr).toLocaleDateString('en', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
        return (
          <button
            key={n.id}
            onClick={() => setEditingDate(dateStr)}
            style={{
              textAlign: 'left',
              background: 'var(--surface-alt)',
              border: '1px solid var(--border)',
              borderRadius: 12,
              padding: '12px 14px',
              cursor: 'pointer',
            }}
          >
            <p style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</p>
            <p style={{ fontSize: 14, color: 'var(--text)', lineHeight: 1.4, overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
              {text || <span style={{ color: 'var(--muted)' }}>Empty note</span>}
            </p>
          </button>
        )
      })}

      {editingDate && editingNote && (
        <NoteForm
          dateStr={editingDate}
          initialContent={editingNote.content || ''}
          onSubmit={handleSave}
          onClose={() => setEditingDate(null)}
        />
      )}
    </div>
  )
}
