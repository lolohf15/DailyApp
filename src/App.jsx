import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { supabase } from './lib/supabase'
import Auth from './components/Auth'
import Nav from './components/Nav'
import PageTransition from './components/PageTransition'
import Home from './pages/Home'
import TasksPage from './pages/TasksPage'
import HabitsPage from './pages/HabitsPage'
import HistoryPage from './pages/HistoryPage'
import CheckinPage from './pages/CheckinPage'

export default function App() {
  const [session, setSession] = useState(undefined)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => setSession(session))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => setSession(session))
    return () => subscription.unsubscribe()
  }, [])

  if (session === undefined) {
    return (
      <div style={{ minHeight: '100dvh', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: 20, height: 20, borderRadius: '50%', border: '2px solid var(--border)', borderTopColor: 'var(--accent)', animation: 'spin 0.8s linear infinite' }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    )
  }

  if (!session) return <Auth />

  return (
    <BrowserRouter>
      <div style={{ minHeight: '100dvh', background: 'var(--bg)' }}>
        <main style={{ maxWidth: 480, margin: '0 auto', padding: 'env(safe-area-inset-top, 0px) 16px 96px', overflowX: 'hidden' }}>
          <PageTransition>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/tasks" element={<TasksPage />} />
              <Route path="/habits" element={<HabitsPage />} />
              <Route path="/history" element={<HistoryPage />} />
              <Route path="/checkin" element={<CheckinPage />} />
            </Routes>
          </PageTransition>
        </main>
        <Nav />
      </div>
    </BrowserRouter>
  )
}
