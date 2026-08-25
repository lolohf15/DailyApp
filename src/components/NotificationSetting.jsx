import { useState, useEffect } from 'react'
import { Bell, BellOff } from 'lucide-react'
import {
  isPushSupported,
  isIosStandaloneRequired,
  getPushSubscriptionStatus,
  subscribeToPushNotifications,
  unsubscribeFromPushNotifications,
} from '../lib/push'

export default function NotificationSetting() {
  const [status, setStatus] = useState('loading') // loading | subscribed | unsubscribed | unsupported
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!isPushSupported()) {
      setStatus('unsupported')
      return
    }
    getPushSubscriptionStatus().then(setStatus).catch(() => setStatus('unsubscribed'))
  }, [])

  if (status === 'unsupported') return null

  const needsIosInstall = isIosStandaloneRequired()

  async function handleToggle() {
    setBusy(true)
    setError(null)
    try {
      if (status === 'subscribed') {
        await unsubscribeFromPushNotifications()
        setStatus('unsubscribed')
      } else {
        await subscribeToPushNotifications()
        setStatus('subscribed')
      }
    } catch (err) {
      setError(err.message || 'Could not update notification settings')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div style={{
      background: 'var(--surface)',
      border: '1px solid var(--border)',
      borderRadius: 16,
      padding: 16,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {status === 'subscribed' ? <Bell size={16} color="var(--accent)" /> : <BellOff size={16} color="var(--muted)" />}
        <div style={{ flex: 1 }}>
          <p style={{ fontSize: 13, fontWeight: 500 }}>Daily check-in</p>
          <p style={{ fontSize: 12, color: 'var(--muted)', marginTop: 1 }}>
            {status === 'subscribed' ? 'Reminder at 10pm every day' : 'Get a reminder every day at 10pm'}
          </p>
        </div>

        {status === 'loading' ? (
          <span style={{ fontSize: 12, color: 'var(--muted)' }}>...</span>
        ) : needsIosInstall ? null : (
          <button
            onClick={handleToggle}
            disabled={busy}
            style={{
              background: status === 'subscribed' ? 'var(--surface-alt)' : 'var(--accent)',
              border: status === 'subscribed' ? '1px solid var(--border)' : 'none',
              borderRadius: 8,
              padding: '7px 12px',
              color: status === 'subscribed' ? 'var(--text)' : 'var(--bg)',
              fontSize: 12,
              fontWeight: 500,
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            {busy ? '...' : status === 'subscribed' ? 'Turn off' : 'Turn on'}
          </button>
        )}
      </div>

      {needsIosInstall && (
        <p style={{ fontSize: 12, color: 'var(--muted)', marginTop: 10, lineHeight: 1.4 }}>
          On iPhone, add Diario to your Home Screen first (Share → Add to Home Screen), then open it from there to turn this on.
        </p>
      )}

      {error && (
        <p style={{ fontSize: 12, color: '#ff6b6b', marginTop: 10 }}>{error}</p>
      )}
    </div>
  )
}
