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

async function listCalendars(accessToken: string): Promise<{ id: string; summary: string; backgroundColor?: string }[]> {
  const res = await fetch('https://www.googleapis.com/calendar/v3/users/me/calendarList?minAccessRole=reader', {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  if (!res.ok) return [{ id: 'primary', summary: 'primary' }]
  const data = await res.json()
  const items = (data.items || []).filter((c: any) => c.selected !== false && c.deleted !== true)
  return items.length ? items : [{ id: 'primary', summary: 'primary' }]
}

async function listEvents(accessToken: string, calendarId: string, timeMin: string, timeMax: string) {
  const params = new URLSearchParams({ timeMin, timeMax, singleEvents: 'true', orderBy: 'startTime' })
  const res = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events?${params}`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  )
  if (!res.ok) return []
  const data = await res.json()
  return data.items || []
}

function eventSortKey(e: any): string {
  return e.start?.dateTime || e.start?.date || ''
}

// The same class often lands on both a personal calendar and a shared
// schedule calendar (independent events, different iCalUIDs) — collapse
// same title + same start/end into one so it isn't shown twice.
function dedupeEvents(events: any[]): any[] {
  const seen = new Map<string, any>()
  for (const e of events) {
    const key = `${e.summary}|${eventSortKey(e)}|${e.end?.dateTime || e.end?.date || ''}`
    if (!seen.has(key)) seen.set(key, e)
  }
  return [...seen.values()]
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: cors })
  }

  try {
    const accessToken = await getAccessToken()

    const url = new URL(req.url)
    const timeMinParam = url.searchParams.get('timeMin')
    const timeMaxParam = url.searchParams.get('timeMax')
    const dateParam = url.searchParams.get('date')

    let timeMin: string
    let timeMax: string
    if (timeMinParam && timeMaxParam) {
      timeMin = timeMinParam
      timeMax = timeMaxParam
    } else {
      // Fallback: treat the given (or current) date as a UTC calendar day.
      // Callers should prefer timeMin/timeMax computed from the user's local timezone.
      const target = dateParam ? new Date(`${dateParam}T00:00:00Z`) : new Date()
      if (isNaN(target.getTime())) {
        return new Response(JSON.stringify({ error: 'Invalid date' }), {
          status: 400,
          headers: { ...cors, 'Content-Type': 'application/json' },
        })
      }
      const start = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth(), target.getUTCDate()))
      const end = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth(), target.getUTCDate() + 1))
      timeMin = start.toISOString()
      timeMax = end.toISOString()
    }

    const calendars = await listCalendars(accessToken)
    const eventLists = await Promise.all(
      calendars.map(async (cal) => {
        const events = await listEvents(accessToken, cal.id, timeMin, timeMax)
        return events.map((e: any) => ({ ...e, calendarSummary: cal.summary, calendarColor: cal.backgroundColor }))
      })
    )

    const items = dedupeEvents(eventLists.flat().filter((e: any) => e.status !== 'cancelled'))
      .sort((a: any, b: any) => eventSortKey(a).localeCompare(eventSortKey(b)))

    return new Response(JSON.stringify({ items }), {
      status: 200,
      headers: { ...cors, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...cors, 'Content-Type': 'application/json' },
    })
  }
})
