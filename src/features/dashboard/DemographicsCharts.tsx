import { useMemo } from 'react'
import {
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { DemographicsBucket } from '../../types/api'
import { makeTimeFormatter } from '../../lib/format'

const COLORS = { male: '#2563eb', female: '#db2777' }

interface Point {
  t: number
  male: number
  female: number
  local: string
}

interface TimeseriesProps {
  buckets: DemographicsBucket[]
  timeZone: string
}

/** Male vs female over time. Values are hourly averages, not counts. */
export function DemographicsTimeseries({ buckets, timeZone }: TimeseriesProps) {
  const data = useMemo<Point[]>(
    () => buckets.map((b) => ({ t: b.utc, male: b.male, female: b.female, local: b.local })),
    [buckets],
  )
  const formatTick = useMemo(() => makeTimeFormatter(timeZone), [timeZone])

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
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
        <YAxis tick={{ fontSize: 12, fill: '#64748b' }} width={44} allowDecimals={false} />
        <Tooltip
          labelFormatter={(_label, payload) =>
            (payload?.[0]?.payload as Point | undefined)?.local ?? ''
          }
          formatter={(value, name) => [`${Number(value).toFixed(1)}`, String(name)]}
        />
        <Legend />
        <Line
          type="monotone"
          dataKey="male"
          name="Male"
          stroke={COLORS.male}
          strokeWidth={2}
          dot={false}
          isAnimationActive={false}
        />
        <Line
          type="monotone"
          dataKey="female"
          name="Female"
          stroke={COLORS.female}
          strokeWidth={2}
          dot={false}
          isAnimationActive={false}
        />
      </LineChart>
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
  const totals = useMemo(() => {
    let male = 0
    let female = 0
    for (const b of buckets) {
      male += b.male
      female += b.female
    }
    return [
      { name: 'Male', value: male },
      { name: 'Female', value: female },
    ]
  }, [buckets])

  const total = totals[0].value + totals[1].value
  return (
    <div className="flex h-full flex-col">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={totals}
            dataKey="value"
            nameKey="name"
            innerRadius="55%"
            outerRadius="85%"
            paddingAngle={2}
            isAnimationActive={false}
          >
            <Cell fill={COLORS.male} />
            <Cell fill={COLORS.female} />
          </Pie>
          <Tooltip
            formatter={(value, name) => {
              const pct = total > 0 ? (Number(value) / total) * 100 : 0
              return [`${pct.toFixed(1)}%`, String(name)]
            }}
          />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
