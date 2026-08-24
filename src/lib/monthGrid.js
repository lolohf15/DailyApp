import { formatDateStr } from './date'

export const WEEKDAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

// Returns a 5-6 week grid of day cells covering the given month, padded
// with leading/trailing days from adjacent months so every row has 7 days.
export function buildMonthGrid(year, month) {
  const firstOfMonth = new Date(year, month, 1)
  const startOffset = firstOfMonth.getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const cells = []
  const cursor = new Date(year, month, 1 - startOffset)
  while (cells.length < 42) {
    cells.push({
      date: new Date(cursor),
      dateStr: formatDateStr(cursor),
      inMonth: cursor.getMonth() === month,
    })
    cursor.setDate(cursor.getDate() + 1)
  }
  // Drop trailing all-out-of-month rows once we've covered the whole month.
  while (cells.length > 35 && !cells.slice(-7).some(c => c.inMonth)) {
    cells.splice(-7, 7)
  }
  void daysInMonth
  return cells
}
