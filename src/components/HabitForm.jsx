import { useState } from 'react'
import { X, Check } from 'lucide-react'
import { HABIT_COLORS } from '../lib/colors'

export default function HabitForm({ onSubmit, onClose }) {
  const [name, setName] = useState('')
  const [color, setColor] = useState(HABIT_COLORS[0].name)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!name.trim()) return
    setSubmitting(true)
    setError(null)
    try {
      await onSubmit({ name: name.trim(), color })
      onClose()
    } catch (err) {
      setError('Could not create habit')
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
          <h2 style={{ fontSize: 16, fontWeight: 600 }}>New habit</h2>
          <button
            onClick={onClose}
            aria-label="Close"
            style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', padding: 4 }}
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <input
            type="text"
            placeholder="Habit name"
            value={name}
            onChange={e => setName(e.target.value)}
            autoFocus
            required
            style={inputStyle}
          />

          <div>
            <p style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Color</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {HABIT_COLORS.map(c => {
                const active = c.name === color
                return (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setColor(c.name)}
                    aria-label={c.name}
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: '50%',
                      background: c.hex,
                      border: active ? '2px solid var(--text)' : '2px solid transparent',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      transition: 'transform 120ms var(--ease-out)',
                    }}
                  >
                    {active && <Check size={14} color="var(--bg)" strokeWidth={3} />}
                  </button>
                )
              })}
            </div>
          </div>

          {error && (
            <p style={{ fontSize: 13, color: '#ff6b6b', padding: '8px 12px', background: 'rgba(255,107,107,0.08)', borderRadius: 8 }}>
              {error}
            </p>
          )}

          <button type="submit" disabled={submitting || !name.trim()} style={buttonStyle}>
            {submitting ? 'Creating...' : 'Create habit'}
          </button>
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
