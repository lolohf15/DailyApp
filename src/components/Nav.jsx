import { NavLink } from 'react-router-dom'
import { Home, CalendarDays, Flame, LineChart } from 'lucide-react'

const TABS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/tasks', label: 'Tasks', icon: CalendarDays },
  { to: '/habits', label: 'Habits', icon: Flame },
  { to: '/progress', label: 'Progress', icon: LineChart },
]

export default function Nav() {
  return (
    <nav style={{
      position: 'fixed',
      bottom: 0,
      left: 0,
      right: 0,
      background: 'var(--surface)',
      borderTop: '1px solid var(--border)',
      display: 'flex',
      justifyContent: 'center',
      gap: 4,
      padding: '10px 16px env(safe-area-inset-bottom, 12px)',
      zIndex: 100,
      backdropFilter: 'blur(12px)',
    }}>
      {TABS.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          style={({ isActive }) => ({
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 3,
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: '6px 18px',
            borderRadius: 10,
            color: isActive ? 'var(--accent)' : 'var(--muted)',
            fontSize: 11,
            fontWeight: isActive ? 600 : 400,
            transition: 'color 150ms var(--ease-out)',
            textDecoration: 'none',
          })}
        >
          <Icon size={19} />
          {label}
        </NavLink>
      ))}
    </nav>
  )
}
