import { useState } from 'react'
import SegmentedControl from '../components/SegmentedControl'
import LineChart from '../components/LineChart'
import { useTaskProgress } from '../hooks/useTaskProgress'

const RANGES = [
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
  { value: 'year', label: 'Year' },
]

export default function ProgressPage() {
  const [range, setRange] = useState('month')
  const { data, loading } = useTaskProgress(range)

  const total = data.reduce((sum, d) => sum + d.count, 0)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, paddingTop: 20 }}>
      <div>
        <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--muted)', letterSpacing: '0.07em', textTransform: 'uppercase' }}>
          Tasks completed
        </span>
      </div>

      <SegmentedControl options={RANGES} value={range} onChange={setRange} />

      <div style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 16,
        padding: 16,
      }}>
        <p style={{ fontSize: 22, fontWeight: 600, marginBottom: 2 }}>{total}</p>
        <p style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 14 }}>
          completed this {range}
        </p>

        {loading ? (
          <p style={{ color: 'var(--muted)', fontSize: 13 }}>Loading...</p>
        ) : (
          <LineChart data={data} />
        )}
      </div>
    </div>
  )
}
