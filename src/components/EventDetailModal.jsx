import { X, MapPin, AlignLeft, ExternalLink } from 'lucide-react'

function formatTimeRange(event) {
  if (event.start?.date && !event.start?.dateTime) return 'All day'
  const start = new Date(event.start.dateTime)
  const end = new Date(event.end.dateTime)
  const opts = { hour: 'numeric', minute: '2-digit' }
  return `${start.toLocaleTimeString('en', opts)} – ${end.toLocaleTimeString('en', opts)}`
}

function formatDateLabel(event) {
  const iso = event.start?.dateTime || event.start?.date
  const date = new Date(iso)
  return date.toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long' })
}

export default function EventDetailModal({ event, onClose }) {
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
          width: '100%',
          maxWidth: 480,
          maxHeight: '85vh',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <div style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: 12,
          padding: '20px 20px 18px',
          flexShrink: 0,
        }}>
          <div>
            <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--success)', letterSpacing: '0.07em', textTransform: 'uppercase', marginBottom: 4 }}>
              {event.calendarSummary || 'Google Calendar'}
            </p>
            <h2 style={{ fontSize: 16, fontWeight: 600, lineHeight: 1.3 }}>{event.summary || 'Untitled event'}</h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', padding: 4, flexShrink: 0 }}
          >
            <X size={18} />
          </button>
        </div>

        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          overflowY: 'auto',
          padding: '0 20px calc(20px + env(safe-area-inset-bottom, 0px))',
        }}>
          <div>
            <p style={{ fontSize: 14, color: 'var(--text)' }}>{formatDateLabel(event)}</p>
            <p style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>{formatTimeRange(event)}</p>
          </div>

          {event.location && (
            <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
              <MapPin size={14} color="var(--muted)" style={{ marginTop: 2, flexShrink: 0 }} />
              <p style={{ fontSize: 13, color: 'var(--text)', lineHeight: 1.4 }}>{event.location}</p>
            </div>
          )}

          {event.description && (
            <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
              <AlignLeft size={14} color="var(--muted)" style={{ marginTop: 2, flexShrink: 0 }} />
              <p style={{ fontSize: 13, color: 'var(--text)', lineHeight: 1.5, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{event.description}</p>
            </div>
          )}

          {event.htmlLink && (
            <a
              href={event.htmlLink}
              target="_blank"
              rel="noopener noreferrer"
              style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--accent)', textDecoration: 'none', flexShrink: 0 }}
            >
              <ExternalLink size={14} />
              Open in Google Calendar
            </a>
          )}
        </div>
      </div>
    </div>
  )
}
