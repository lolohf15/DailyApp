import { useState } from 'react'
import { X } from 'lucide-react'
import { todayStr, parseDateStr } from '../lib/date'

export default function NoteForm({ dateStr, initialContent, onSubmit, onClose }) {
  const [content, setContent] = useState(initialContent || '')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  const isToday = dateStr === todayStr()
  const label = isToday
    ? 'Today'
    : parseDateStr(dateStr).toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long' })

  async function handleSubmit(e) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      await onSubmit(content)
      onClose()
    } catch (err) {
      setError('Could not save note')
    } finally {
      setSubmitting(false)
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
          <h2 style={{ fontSize: 16, fontWeight: 600 }}>{label}</h2>
          <button
            onClick={onClose}
            aria-label="Close"
            style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', padding: 4 }}
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <textarea
            placeholder="Write something about today..."
            value={content}
            onChange={e => setContent(e.target.value)}
            autoFocus
            rows={5}
            style={textareaStyle}
          />

          {error && (
            <p style={{ fontSize: 13, color: '#ff6b6b', padding: '8px 12px', background: 'rgba(255,107,107,0.08)', borderRadius: 8 }}>
              {error}
            </p>
          )}

          <button type="submit" disabled={submitting} style={buttonStyle}>
            {submitting ? 'Saving...' : 'Save note'}
          </button>
        </form>
      </div>
    </div>
  )
}

const textareaStyle = {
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
