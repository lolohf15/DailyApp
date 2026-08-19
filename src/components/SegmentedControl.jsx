export default function SegmentedControl({ options, value, onChange }) {
  return (
    <div style={{
      display: 'flex',
      background: 'var(--surface-alt)',
      border: '1px solid var(--border)',
      borderRadius: 10,
      padding: 3,
      gap: 2,
    }}>
      {options.map(opt => {
        const active = opt.value === value
        return (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            style={{
              flex: 1,
              background: active ? 'var(--surface)' : 'transparent',
              border: 'none',
              borderRadius: 7,
              padding: '7px 10px',
              color: active ? 'var(--text)' : 'var(--muted)',
              fontSize: 12,
              fontWeight: active ? 600 : 500,
              cursor: 'pointer',
              transition: 'background 150ms var(--ease-out), color 150ms var(--ease-out), transform 120ms var(--ease-out)',
            }}
            onPointerDown={e => { e.currentTarget.style.transform = 'scale(0.97)' }}
            onPointerUp={e => { e.currentTarget.style.transform = 'scale(1)' }}
            onPointerLeave={e => { e.currentTarget.style.transform = 'scale(1)' }}
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}
