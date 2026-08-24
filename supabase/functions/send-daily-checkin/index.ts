// Sends the 22:00 daily check-in Web Push notification to every stored
// subscription. Invoked by the 'daily-checkin-push' pg_cron job (see
// supabase/migrations/20260824110000_daily_checkin_cron.sql), or manually
// for testing via `supabase functions invoke send-daily-checkin`.
//
// FEASIBILITY NOTE: this uses `npm:web-push`, which Supabase's Deno Edge
// Runtime supports loading via npm specifiers. If that import fails to
// resolve or behave correctly when deployed, fall back to hand-signing
// VAPID JWTs + aes128gcm payload encryption (RFC 8291) via Deno's native
// Web Crypto (`crypto.subtle`) instead of this library.

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import webpush from 'npm:web-push@3'

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
const VAPID_PUBLIC_KEY = Deno.env.get('VAPID_PUBLIC_KEY')!
const VAPID_PRIVATE_KEY = Deno.env.get('VAPID_PRIVATE_KEY')!
const VAPID_SUBJECT = Deno.env.get('VAPID_SUBJECT')!

webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY)

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: cors })
  }

  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)

  const { data: subs, error } = await supabase.from('push_subscriptions').select('*')
  if (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...cors, 'Content-Type': 'application/json' },
    })
  }

  const payload = JSON.stringify({
    title: 'Diario',
    body: '¿Cómo te fue hoy? Toca para tu check-in.',
    url: '/checkin',
  })

  const results = await Promise.allSettled(
    (subs || []).map((sub) =>
      webpush.sendNotification(
        {
          endpoint: sub.endpoint,
          keys: { p256dh: sub.p256dh, auth: sub.auth_key },
        },
        payload
      )
    )
  )

  const expiredEndpoints: string[] = []
  results.forEach((result, i) => {
    if (result.status === 'rejected') {
      const statusCode = result.reason?.statusCode
      if (statusCode === 404 || statusCode === 410) {
        expiredEndpoints.push(subs[i].endpoint)
      }
    }
  })

  if (expiredEndpoints.length > 0) {
    await supabase.from('push_subscriptions').delete().in('endpoint', expiredEndpoints)
  }

  return new Response(
    JSON.stringify({ sent: (subs || []).length, cleaned: expiredEndpoints.length }),
    { status: 200, headers: { ...cors, 'Content-Type': 'application/json' } }
  )
})
