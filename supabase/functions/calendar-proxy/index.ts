import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

const CLIENT_ID = Deno.env.get('GOOGLE_CLIENT_ID')!
const CLIENT_SECRET = Deno.env.get('GOOGLE_CLIENT_SECRET')!
const REFRESH_TOKEN = Deno.env.get('GOOGLE_REFRESH_TOKEN')!

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

async function getAccessToken(): Promise<string> {
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
      refresh_token: REFRESH_TOKEN,
      grant_type: 'refresh_token',
    }),
  })
  const data = await res.json()
  if (!data.access_token) throw new Error('Failed to get access token')
  return data.access_token
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: cors })
  }

  try {
    const accessToken = await getAccessToken()

    const url = new URL(req.url)
    const dateParam = url.searchParams.get('date')
    const target = dateParam ? new Date(`${dateParam}T00:00:00`) : new Date()
    if (isNaN(target.getTime())) {
      return new Response(JSON.stringify({ error: 'Invalid date' }), {
        status: 400,
        headers: { ...cors, 'Content-Type': 'application/json' },
      })
    }
    const startOfDay = new Date(target.getFullYear(), target.getMonth(), target.getDate()).toISOString()
    const endOfDay = new Date(target.getFullYear(), target.getMonth(), target.getDate() + 1).toISOString()

    const params = new URLSearchParams({
      timeMin: startOfDay,
      timeMax: endOfDay,
      singleEvents: 'true',
      orderBy: 'startTime',
    })

    const calRes = await fetch(
      `https://www.googleapis.com/calendar/v3/calendars/primary/events?${params}`,
      { headers: { Authorization: `Bearer ${accessToken}` } }
    )

    const data = await calRes.json()
    return new Response(JSON.stringify(data), {
      status: calRes.status,
      headers: { ...cors, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...cors, 'Content-Type': 'application/json' },
    })
  }
})
