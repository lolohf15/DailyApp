import { subscribeToPush, unsubscribeFromPush } from './api'

// Web Push subscription keys arrive base64url-encoded; the Push API needs
// a raw Uint8Array for applicationServerKey.
function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const rawData = atob(base64)
  return Uint8Array.from([...rawData].map(char => char.charCodeAt(0)))
}

export function isPushSupported() {
  return 'serviceWorker' in navigator && 'PushManager' in window
}

export function isIosStandaloneRequired() {
  const isIos = /iPad|iPhone|iPod/.test(navigator.userAgent)
  const isStandalone = window.navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches
  return isIos && !isStandalone
}

export async function getPushSubscriptionStatus() {
  if (!isPushSupported()) return 'unsupported'
  const registration = await navigator.serviceWorker.ready
  const existing = await registration.pushManager.getSubscription()
  return existing ? 'subscribed' : 'unsubscribed'
}

export async function subscribeToPushNotifications() {
  const permission = await Notification.requestPermission()
  if (permission !== 'granted') throw new Error('Notification permission denied')

  const registration = await navigator.serviceWorker.ready
  const applicationServerKey = urlBase64ToUint8Array(import.meta.env.VITE_VAPID_PUBLIC_KEY)
  const subscription = await registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey,
  })

  const json = subscription.toJSON()
  await subscribeToPush({
    endpoint: json.endpoint,
    p256dh: json.keys.p256dh,
    auth: json.keys.auth,
  })
  return subscription
}

export async function unsubscribeFromPushNotifications() {
  const registration = await navigator.serviceWorker.ready
  const existing = await registration.pushManager.getSubscription()
  if (!existing) return
  const endpoint = existing.endpoint
  await existing.unsubscribe()
  await unsubscribeFromPush(endpoint)
}
