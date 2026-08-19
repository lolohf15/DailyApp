export function formatDateStr(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function todayStr() {
  return formatDateStr(new Date())
}

export function parseDateStr(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function addDays(dateStr, n) {
  const date = parseDateStr(dateStr)
  date.setDate(date.getDate() + n)
  return formatDateStr(date)
}

export function localDayBounds(dateStr) {
  return {
    start: new Date(`${dateStr}T00:00:00`).toISOString(),
    end: new Date(`${dateStr}T23:59:59.999`).toISOString(),
  }
}

// A due timestamp with no explicit time is stored at local midnight —
// treat local midnight as "date only" for display purposes.
export function hasDueTime(due) {
  if (!due) return false
  const d = new Date(due)
  return d.getHours() !== 0 || d.getMinutes() !== 0
}
