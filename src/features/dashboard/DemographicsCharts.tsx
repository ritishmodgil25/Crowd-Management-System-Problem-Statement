import { useMemo } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { DemographicsBucket } from '../../types/api'
import { FemalePersonIcon, MalePersonIcon } from '../../components/icons'
import { makeAxisFormatter } from '../../lib/format'

const COLORS = { male: 'var(--color-male)', female: 'var(--color-female)' }

interface Point {
  t: number
  male: number
  female: number
  local: string
}

interface TimeseriesProps {
  buckets: DemographicsBucket[]
  timeZone: string
  hourly: boolean
}

/** Male vs female over time. Values are hourly averages, not counts of individuals. */
export function DemographicsTimeseries({ buckets, timeZone, hourly }: TimeseriesProps) {
  const data = useMemo<Point[]>(
    () => buckets.map((b) => ({ t: b.utc, male: b.male, female: b.female, local: b.local })),
    [buckets],
  )
  const formatTick = useMemo(() => makeAxisFormatter(timeZone, hourly), [timeZone, hourly])

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 8, right: 12, bottom: 4, left: 8 }}>
        <defs>
          <linearGradient id="maleFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={COLORS.male} stopOpacity={0.22} />
            <stop offset="100%" stopColor={COLORS.male} stopOpacity={0.02} />
          </linearGradient>
          <linearGradient id="femaleFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={COLORS.female} stopOpacity={0.25} />
            <stop offset="100%" stopColor={COLORS.female} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="4 4" stroke="#ececec" />
        <XAxis
          dataKey="t"
          type="number"
          domain={['dataMin', 'dataMax']}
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
          formatter={(value, name) => [`${Number(value).toFixed(1)}`, String(name)]}
        />
        <Area
          type="monotone"
          dataKey="male"
          name="Male"
          stroke={COLORS.male}
          strokeWidth={2}
          fill="url(#maleFill)"
          isAnimationActive={false}
        />
        <Area
          type="monotone"
          dataKey="female"
          name="Female"
          stroke="#8fd0cf"
          strokeWidth={2}
          fill="url(#femaleFill)"
          isAnimationActive={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}

interface SplitProps {
  buckets: DemographicsBucket[]
}

/**
 * Share of male vs female across the range, using the sum of hourly averages.
 * It shows the proportion, not a headcount.
 */
export function DemographicsSplit({ buckets }: SplitProps) {
  const { male, female } = useMemo(() => {
    let m = 0
    let f = 0
    for (const b of buckets) {
      m += b.male
      f += b.female
    }
    return { male: m, female: f }
  }, [buckets])

  const total = male + female
  const malePct = total > 0 ? Math.round((male / total) * 100) : 0
  const femalePct = total > 0 ? 100 - malePct : 0
  // Female first: drawn clockwise from the top, as in the design.
  const slices = [
    { name: 'Female', value: female, color: COLORS.female },
    { name: 'Male', value: male, color: COLORS.male },
  ]

  return (
    <div className="flex h-full flex-col">
      <div className="relative h-[240px] shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={slices}
              dataKey="value"
              nameKey="name"
              innerRadius={82}
              outerRadius={111}
              cornerRadius={8}
              paddingAngle={4}
              startAngle={100}
              endAngle={-260}
              stroke="none"
              isAnimationActive={false}
            >
              {slices.map((s) => (
                <Cell key={s.name} fill={s.color} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value, name) => {
                const pct = total > 0 ? (Number(value) / total) * 100 : 0
                return [`${pct.toFixed(1)}%`, String(name)]
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-sm text-muted">Total Crowd</span>
          <span className="text-xl font-semibold">100%</span>
        </div>
      </div>

      <ul className="mt-4 space-y-2 text-base">
        <li className="flex items-center gap-3">
          <MalePersonIcon className="text-male" />
          <span>
            <strong className="font-semibold">{malePct}%</strong> Males
          </span>
        </li>
        <li className="flex items-center gap-3">
          <FemalePersonIcon className="text-female" />
          <span>
            <strong className="font-semibold">{femalePct}%</strong> Females
          </span>
        </li>
      </ul>
    </div>
  )
}
