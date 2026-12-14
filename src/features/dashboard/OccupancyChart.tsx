import { useMemo } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { OccupancyBucket } from '../../types/api'
import { makeAxisFormatter } from '../../lib/format'

interface OccupancyChartProps {
  buckets: OccupancyBucket[]
  timeZone: string
  /** Label the x-axis by hour (short ranges) rather than by day. */
  hourly: boolean
  /** Time of the newest reading, when it is recent enough to count as live. */
  liveAt?: number
}

interface Point {
  t: number
  avg: number
  local: string
}

/** Red "LIVE" tag that sits on top of the dashed line. */
function LiveTag({ viewBox }: { viewBox?: { x?: number; y?: number } }) {
  const x = viewBox?.x ?? 0
  const y = viewBox?.y ?? 0
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect x={-11} y={-24} width={22} height={44} rx={3} fill="var(--color-live)" />
      <text
        transform="translate(0, -2) rotate(-90)"
        textAnchor="middle"
        dominantBaseline="central"
        fill="#fff"
        fontSize={11}
        fontWeight={700}
      >
        LIVE
      </text>
    </g>
  )
}

export default function OccupancyChart({ buckets, timeZone, hourly, liveAt }: OccupancyChartProps) {
  const data = useMemo<Point[]>(
    () =>
      buckets
        // With a live reading, the line stops there instead of running on to the range end.
        .filter((b) => liveAt === undefined || b.utc <= liveAt)
        .map((b) => ({ t: b.utc, avg: b.avg, local: b.local })),
    [buckets, liveAt],
  )
  const formatTick = useMemo(() => makeAxisFormatter(timeZone, hourly), [timeZone, hourly])

  const first = data[0]?.t ?? 0
  const last = data.at(-1)?.t ?? 0
  // Leave room to the right of the LIVE line, as in the design.
  const domainEnd = liveAt === undefined ? last : last + (last - first) * 0.15

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 30, right: 12, bottom: 4, left: 8 }}>
        <defs>
          <linearGradient id="occupancyFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-line)" stopOpacity={0.22} />
            <stop offset="100%" stopColor="var(--color-line)" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="4 4" stroke="#ececec" />
        <XAxis
          dataKey="t"
          type="number"
          domain={[first, domainEnd]}
          scale="time"
          ticks={hourly ? data.map((p) => p.t) : undefined}
          tickFormatter={(v: number) => formatTick(v)}
          tick={{ fontSize: 15, fill: 'var(--color-muted)' }}
          tickLine={false}
          stroke="#e0e0e0"
          tickMargin={12}
          height={58}
          interval={hourly ? 'equidistantPreserveStart' : 'preserveEnd'}
          minTickGap={hourly ? 12 : 40}
          label={{ value: 'Time', position: 'insideBottom', offset: 2, fill: '#444' }}
        />
        <YAxis
          tick={{ fontSize: 15, fill: 'var(--color-muted)' }}
          tickLine={false}
          stroke="#e0e0e0"
          width={56}
          allowDecimals={false}
          label={{ value: 'Count', angle: -90, position: 'insideLeft', fill: '#444' }}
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
          stroke="var(--color-line)"
          strokeWidth={2}
          fill="url(#occupancyFill)"
          isAnimationActive={false}
        />
        {liveAt !== undefined && (
          <ReferenceLine
            x={liveAt}
            stroke="var(--color-live)"
            strokeDasharray="4 4"
            strokeWidth={2}
            label={<LiveTag />}
          />
        )}
      </AreaChart>
    </ResponsiveContainer>
  )
}
