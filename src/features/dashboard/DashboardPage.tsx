import type { UseQueryResult } from '@tanstack/react-query'
import ChartCard from '../../components/ChartCard'
import RangeSelect from '../../components/RangeSelect'
import StatCard, { type QueryStatus } from '../../components/StatCard'
import { describeDelta, formatCount, formatMinutes } from '../../lib/format'
import { useRangeParam } from '../../hooks/useRangeParam'
import { useSelectedSite } from '../../hooks/useSelectedSite'
import { useDashboardData } from './useDashboardData'
import { DemographicsSplit, DemographicsTimeseries } from './DemographicsCharts'
import OccupancyChart from './OccupancyChart'

function statusOf(query: Pick<UseQueryResult, 'isPending' | 'isError'>): QueryStatus {
  if (query.isError) return 'error'
  if (query.isPending) return 'loading'
  return 'ready'
}

export default function DashboardPage() {
  const { site } = useSelectedSite()
  const { range, setRange } = useRangeParam()
  const d = useDashboardData(site, range)

  const footfallToday = d.todayFootfall.data ?? 0
  const footfallYesterday = d.yesterdayFootfall.data ?? 0
  const dwellToday = d.todayDwell.data
  const dwellYesterday = d.yesterdayDwell.data

  const occupancyBuckets = d.occupancy.data?.buckets ?? []
  const latestHour = occupancyBuckets.at(-1)
  const occupancyEmpty = occupancyBuckets.every((b) => b.avg === 0)

  const demographicsBuckets = d.demographics.data?.buckets ?? []
  const demographicsEmpty = demographicsBuckets.every((b) => b.male === 0 && b.female === 0)

  const anyLoading = [
    d.todayFootfall,
    d.yesterdayFootfall,
    d.todayDwell,
    d.yesterdayDwell,
    d.occupancy,
    d.demographics,
  ].some((q) => q.isPending)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold">Overview</h2>
          {site && (
            <p className="mt-1 text-sm text-slate-500">
              {site.name} · {site.timezone}
            </p>
          )}
        </div>
        <RangeSelect value={range} onChange={setRange} />
      </div>

      {anyLoading && (
        <p className="text-sm text-slate-500">
          Fetching analytics from the server. This can take 10 to 30 seconds.
        </p>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          label="Occupancy, latest hour"
          status={d.occupancy.isError ? 'error' : statusOf(d.occupancy)}
          value={latestHour ? formatCount(Math.round(latestHour.avg)) : '—'}
          note="Hourly average from history. Live updates are not connected yet."
          onRetry={() => d.occupancy.refetch()}
        />

        <StatCard
          label="Today's footfall"
          status={statusOf(d.todayFootfall)}
          value={formatCount(footfallToday)}
          delta={describeDelta(footfallToday, footfallYesterday)}
          note="Entries so far today (site time). Counts entries, not unique visitors."
          onRetry={() => d.todayFootfall.refetch()}
        />

        <StatCard
          label="Average dwell time, today"
          status={statusOf(d.todayDwell)}
          value={dwellToday ? formatMinutes(dwellToday.avgDwellMinutes) : '—'}
          delta={
            dwellToday && dwellYesterday
              ? describeDelta(dwellToday.avgDwellMinutes, dwellYesterday.avgDwellMinutes)
              : undefined
          }
          note={
            dwellToday?.dwellRecords === 0
              ? 'No completed visits yet today.'
              : dwellToday
                ? `Based on ${formatCount(dwellToday.dwellRecords)} completed visits.`
                : undefined
          }
          onRetry={() => d.todayDwell.refetch()}
        />
      </div>

      <ChartCard
        title="Occupancy over time"
        subtitle="Average number of people in the venue, per hour"
        status={statusOf(d.occupancy)}
        isEmpty={occupancyEmpty}
        onRetry={() => d.occupancy.refetch()}
      >
        <OccupancyChart buckets={occupancyBuckets} timeZone={d.timeZone} />
      </ChartCard>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ChartCard
            title="Male vs female over time"
            subtitle="Average per hour in the selected range"
            status={statusOf(d.demographics)}
            isEmpty={demographicsEmpty}
            onRetry={() => d.demographics.refetch()}
          >
            <DemographicsTimeseries buckets={demographicsBuckets} timeZone={d.timeZone} />
          </ChartCard>
        </div>

        <ChartCard
          title="Gender split"
          subtitle="Share across the selected range"
          status={statusOf(d.demographics)}
          isEmpty={demographicsEmpty}
          onRetry={() => d.demographics.refetch()}
        >
          <DemographicsSplit buckets={demographicsBuckets} />
        </ChartCard>
      </div>
    </div>
  )
}
