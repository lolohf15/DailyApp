import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function DateNav({ label, isToday, onPrev, onNext, onToday }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <NavButton onClick={onPrev} label="Previous day">
          <ChevronLeft size={16} />
        </NavButton>
        <NavButton onClick={onNext} label="Next day">
          <ChevronRight size={16} />
        </NavButton>
      </div>

      <p style={{ fontSize: 13, color: 'var(--muted)', flex: 1 }}>{label}</p>

      {!isToday && (
        <button
          onClick={onToday}
          style={{
            background: 'var(--surface-alt)',
            border: '1px solid var(--border)',
            borderRadius: 8,
            padding: '5px 10px',
            color: 'var(--text)',
            fontSize: 12,
            fontWeight: 500,
            cursor: 'pointer',
          }}
        >
          Today
        </button>
      )}
    </div>
  )
}

function NavButton({ onClick, label, children }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      style={{
        width: 28,
        height: 28,
        borderRadius: 8,
        border: '1px solid var(--border)',
        background: 'var(--surface-alt)',
        color: 'var(--text)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        padding: 0,
        flexShrink: 0,
      }}
    >
      {children}
    </button>
  )
}
