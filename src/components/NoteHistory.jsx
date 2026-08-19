import { useState } from 'react'
import { X } from 'lucide-react'
import NoteForm from './NoteForm'
import { useAllNotes } from '../hooks/useNotes'
import { saveNote } from '../lib/api'
import { parseDateStr } from '../lib/date'

export default function NoteHistory({ onClose }) {
  const { notes, loading, refetch } = useAllNotes()
  const [editingDate, setEditingDate] = useState(null)

  const editingNote = notes.find(n => n.date === editingDate)

  async function handleSave(content) {
    await saveNote(editingDate, content)
    refetch()
  }

  return (
    <div
      onClick={onClose}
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
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderBottom: 'none',
          borderRadius: '20px 20px 0 0',
          padding: '20px 20px calc(20px + env(safe-area-inset-bottom, 0px))',
          width: '100%',
          maxWidth: 480,
          maxHeight: '75vh',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18, flexShrink: 0 }}>
          <h2 style={{ fontSize: 16, fontWeight: 600 }}>Past notes</h2>
          <button
            onClick={onClose}
            aria-label="Close"
            style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', padding: 4 }}
          >
            <X size={18} />
          </button>
        </div>

        <div style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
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
        </div>
      </div>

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
