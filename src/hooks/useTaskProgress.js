import { useState, useEffect } from 'react'
import { getCompletedTasksInRange } from '../lib/api'
import { formatDateStr, addDays } from '../lib/date'

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const WEEKDAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function rangeBounds(range) {
  const now = new Date()
  if (range === 'week') {
    const start = addDays(formatDateStr(now), -6)
    return { start, end: formatDateStr(now) }
  }
  if (range === 'month') {
    const start = formatDateStr(new Date(now.getFullYear(), now.getMonth(), 1))
    const end = formatDateStr(new Date(now.getFullYear(), now.getMonth() + 1, 0))
    return { start, end }
  }
  const start = `${now.getFullYear()}-01-01`
  const end = `${now.getFullYear()}-12-31`
  return { start, end }
}

function bucketize(range, results) {
  const counts = {}
  results.forEach(r => {
    const date = r.completed_at
    if (!date) return
    const key = range === 'year' ? date.slice(0, 7) : date
    counts[key] = (counts[key] || 0) + 1
  })

  const now = new Date()
  if (range === 'week') {
    const points = []
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now)
      d.setDate(d.getDate() - i)
      const key = formatDateStr(d)
      points.push({ label: WEEKDAY_NAMES[d.getDay()], count: counts[key] || 0 })
    }
    return points
  }
  if (range === 'month') {
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
    const points = []
    for (let day = 1; day <= daysInMonth; day++) {
      const key = formatDateStr(new Date(now.getFullYear(), now.getMonth(), day))
      points.push({ label: String(day), count: counts[key] || 0 })
    }
    return points
  }
  return MONTH_NAMES.map((label, i) => {
    const key = `${now.getFullYear()}-${String(i + 1).padStart(2, '0')}`
    return { label, count: counts[key] || 0 }
  })
}

export function useTaskProgress(range) {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    const { start, end } = rangeBounds(range)
    getCompletedTasksInRange(start, end)
      .then(res => setData(bucketize(range, res)))
      .catch(() => setData([]))
      .finally(() => setLoading(false))
  }, [range])

  return { data, loading }
}
