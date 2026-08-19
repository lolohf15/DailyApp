import { useState, useEffect } from 'react'
import { getCalendarEvents } from '../lib/api'

export function useCalendarEvents(dateStr) {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    getCalendarEvents(dateStr)
      .then(data => setEvents(data.items || []))
      .catch(() => setEvents([]))
      .finally(() => setLoading(false))
  }, [dateStr])

  return { events, loading }
}
