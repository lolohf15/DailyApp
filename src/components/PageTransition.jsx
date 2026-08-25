import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'

// Bottom-tab destinations are peers (no hierarchy between them), so
// switching between them just cross-fades. /checkin isn't a tab — it's
// reached via a push notification or a link "into" the app — so it gets a
// directional push/pop slide instead, the way a stack navigation would.
const TAB_ORDER = ['/', '/tasks', '/habits', '/history']

function getTransitionKind(prevPath, nextPath) {
  const prevIsTab = TAB_ORDER.includes(prevPath)
  const nextIsTab = TAB_ORDER.includes(nextPath)
  if (prevIsTab && nextIsTab) return 'tab'
  if (!prevIsTab && nextIsTab) return 'pop'
  return 'push'
}

export default function PageTransition({ children }) {
  const location = useLocation()
  const prevPathRef = useRef(location.pathname)
  const kind = getTransitionKind(prevPathRef.current, location.pathname)

  // Update *after* commit, not during render — mutating the ref inline
  // would read back the just-written value on React StrictMode's dev-only
  // double-render, always resolving to 'tab' since prev would equal next.
  useEffect(() => {
    prevPathRef.current = location.pathname
  }, [location.pathname])

  return (
    <div key={location.pathname} className={`page-transition page-enter-${kind}`}>
      {children}
    </div>
  )
}
