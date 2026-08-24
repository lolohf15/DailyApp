import { useState, useEffect, useCallback } from 'react'
import { getTasksInRange, getCalendarEventsInRange } from '../lib/api'
import { formatDateStr } from '../lib/date'

// year, month: month is 0-indexed (matches Date.getMonth()).
export function useMonthActivity(year, month) {
  const [tasksByDate, setTasksByDate] = useState(new Map())
  const [eventsByDate, setEventsByDate] = useState(new Map())
  const [loading, setLoading] = useState(true)

  const refetch = useCallback(() => {
    const start = formatDateStr(new Date(year, month, 1))
    const end = formatDateStr(new Date(year, month + 1, 0))

    setLoading(true)
    return Promise.all([
      getTasksInRange(start, end),
      getCalendarEventsInRange(start, end).catch(() => ({ items: [] })),
    ])
      .then(([tasks, calendarData]) => {
        const tMap = new Map()
        for (const t of tasks) {
          if (!t.due) continue
          const key = formatDateStr(new Date(t.due))
          tMap.set(key, (tMap.get(key) || 0) + 1)
        }
        setTasksByDate(tMap)

        const eMap = new Map()
        for (const e of calendarData.items || []) {
          const iso = e.start?.dateTime || e.start?.date
          if (!iso) continue
          const key = formatDateStr(new Date(iso))
          eMap.set(key, (eMap.get(key) || 0) + 1)
        }
        setEventsByDate(eMap)
      })
      .finally(() => setLoading(false))
  }, [year, month])

  useEffect(() => { refetch() }, [refetch])

  return { tasksByDate, eventsByDate, loading, refetch }
}
