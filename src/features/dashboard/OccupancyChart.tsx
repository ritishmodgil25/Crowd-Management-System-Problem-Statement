import { useMemo } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { OccupancyBucket } from '../../types/api'
import { makeTimeFormatter } from '../../lib/format'

interface OccupancyChartProps {
  buckets: OccupancyBucket[]
  timeZone: string
}

interface Point {
  t: number
  avg: number
  local: string
}

export default function OccupancyChart({ buckets, timeZone }: OccupancyChartProps) {
  const data = useMemo<Point[]>(
    () => buckets.map((b) => ({ t: b.utc, avg: b.avg, local: b.local })),
    [buckets],
  )
  const formatTick = useMemo(() => makeTimeFormatter(timeZone), [timeZone])

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
        <defs>
          <linearGradient id="occupancyFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0f172a" stopOpacity={0.25} />
            <stop offset="100%" stopColor="#0f172a" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
        <XAxis
          dataKey="t"
          type="number"
          domain={['dataMin', 'dataMax']}
          scale="time"
          tickFormatter={(v: number) => formatTick(v)}
          tick={{ fontSize: 12, fill: '#64748b' }}
          minTickGap={40}
        />
        <YAxis
          tick={{ fontSize: 12, fill: '#64748b' }}
          width={44}
          allowDecimals={false}
          label={{ value: 'People', angle: -90, position: 'insideLeft', fill: '#64748b' }}
        />
        <Tooltip
          labelFormatter={(_label, payload) =>
            (payload?.[0]?.payload as Point | undefined)?.local ?? ''
          }
          formatter={(value) => [`${Number(value).toFixed(1)} people`, 'Hourly average']}
        />
        <Area
          type="monotone"
          dataKey="avg"
          stroke="#0f172a"
          strokeWidth={2}
          fill="url(#occupancyFill)"
          isAnimationActive={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}
