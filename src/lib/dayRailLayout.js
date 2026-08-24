// Side-by-side collision layout for the day timeline (DayRail), same idea
// as Google Calendar/Fantastical: items whose time ranges overlap split the
// available width between them instead of stacking on top of each other.

export const ASSUMED_TASK_DURATION_MIN = 40

// items: [{ id, startIso, endIso, ...rest }] — must already have startIso/endIso.
// returns a new array of the same items augmented with { col, colCount }.
export function layoutDayItems(items) {
  const sorted = [...items].sort((a, b) => new Date(a.startIso) - new Date(b.startIso))

  // Group into overlap clusters: items connected transitively by overlapping ranges.
  const clusters = []
  let current = []
  let clusterEnd = -Infinity

  for (const item of sorted) {
    const start = new Date(item.startIso).getTime()
    const end = new Date(item.endIso).getTime()
    if (current.length === 0 || start < clusterEnd) {
      current.push(item)
      clusterEnd = Math.max(clusterEnd, end)
    } else {
      clusters.push(current)
      current = [item]
      clusterEnd = end
    }
  }
  if (current.length > 0) clusters.push(current)

  const result = []
  for (const cluster of clusters) {
    // Greedy column assignment within the cluster.
    const columnEnds = [] // last end time placed in each column
    const placed = []
    for (const item of cluster) {
      const start = new Date(item.startIso).getTime()
      const end = new Date(item.endIso).getTime()
      let col = columnEnds.findIndex(colEnd => colEnd <= start)
      if (col === -1) {
        col = columnEnds.length
        columnEnds.push(end)
      } else {
        columnEnds[col] = end
      }
      placed.push({ ...item, col })
    }
    const colCount = columnEnds.length
    for (const item of placed) result.push({ ...item, colCount })
  }

  return result
}
