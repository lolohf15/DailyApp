import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'

export function Card({ to, label, children }) {
  return (
    <Link
      to={to}
      className="press"
      style={{
        display: 'block',
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 16,
        padding: 16,
        textDecoration: 'none',
        color: 'inherit',
        transition: 'border-color 150ms var(--ease-out), transform 120ms var(--ease-out)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--muted)', letterSpacing: '0.07em', textTransform: 'uppercase' }}>
          {label}
        </span>
        <ChevronRight size={14} color="var(--muted)" />
      </div>
      {children}
    </Link>
  )
}

export function SectionCard({ to, label, children }) {
  return (
    <div style={{
      background: 'var(--surface)',
      border: '1px solid var(--border)',
      borderRadius: 16,
      padding: 16,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--muted)', letterSpacing: '0.07em', textTransform: 'uppercase' }}>
          {label}
        </span>
        <Link to={to} className="press" style={{ display: 'flex', color: 'var(--muted)' }}>
          <ChevronRight size={14} />
        </Link>
      </div>
      {children}
    </div>
  )
}

export function Loading() {
  return <p style={{ fontSize: 13, color: 'var(--muted)' }}>Loading...</p>
}
