import type { UseQueryResult } from '@tanstack/react-query'
import ChartCard from '../../components/ChartCard'
import RangeSelect from '../../components/RangeSelect'
import Stat, { type QueryStatus } from '../../components/StatCard'
import { describeDelta, formatCount, formatDwellDuration } from '../../lib/format'
import { RANGE_OPTIONS } from '../../lib/timeRanges'
import { useRangeParam } from '../../hooks/useRangeParam'
import { useSelectedSite } from '../../hooks/useSelectedSite'
import { useDashboardData } from './useDashboardData'
import { DemographicsSplit, DemographicsTimeseries } from './DemographicsCharts'
import OccupancyChart from './OccupancyChart'

const HOUR_MS = 60 * 60 * 1000
/** A reading newer than this counts as live; older data gets no LIVE marker. */
const LIVE_WINDOW_MS = 2 * HOUR_MS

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
  const sameHourYesterday = latestHour
    ? occupancyBuckets.find((b) => b.utc === latestHour.utc - 24 * HOUR_MS)
    : undefined
  const occupancyEmpty = occupancyBuckets.every((b) => b.avg === 0)

  // windows.today ends at "now", snapped to five minutes.
  const newestReading = occupancyBuckets.findLast((b) => b.avg > 0)
  const liveAt =
    newestReading && d.windows.today.toUtc - newestReading.utc <= LIVE_WINDOW_MS
      ? newestReading.utc
      : undefined

  const demographicsBuckets = d.demographics.data?.buckets ?? []
  const demographicsEmpty = demographicsBuckets.every((b) => b.male === 0 && b.female === 0)
  const hourly = range === 'last24h'
  // Zeros in the cards are real when nothing was recorded today; say so rather than leave a doubt.
  const noVisitsToday = d.todayFootfall.data === 0 && d.todayDwell.data?.dwellRecords === 0
  const rangeName = RANGE_OPTIONS.find((o) => o.value === range)?.label.toLowerCase()

  const anyLoading = [
    d.todayFootfall,
    d.yesterdayFootfall,
    d.todayDwell,
    d.yesterdayDwell,
    d.occupancy,
    d.demographics,
  ].some((q) => q.isPending)

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2
          className="text-2xl font-medium"
          title={site ? `${site.name} · ${site.timezone}` : undefined}
        >
          Overview
        </h2>
        <RangeSelect value={range} onChange={setRange} />
      </div>

      {anyLoading && (
        <p className="mt-2 text-sm text-muted">
          Fetching analytics from the server. This can take 10 to 30 seconds.
        </p>
      )}

      {/* The note shares the heading's line, so it does not push the chart down. */}
      <div className="mt-7 mb-4 flex flex-wrap items-baseline gap-x-4">
        <h3 className="text-[22px] font-medium">Occupancy</h3>
        {noVisitsToday && (
          <p className="text-sm text-muted">
            No visits recorded today.
            {d.occupancy.data && !occupancyEmpty && ` The charts show the ${rangeName}.`}
          </p>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="card flex flex-col gap-6 p-5 sm:flex-row sm:gap-0 sm:divide-x sm:divide-card-border">
          <div className="flex flex-1 sm:pr-5">
            <Stat
              label="Live Occupancy"
              hint={liveAt === undefined ? 'latest hourly average' : undefined}
              status={statusOf(d.occupancy)}
              value={latestHour ? formatCount(Math.round(latestHour.avg)) : '--'}
              delta={
                latestHour && sameHourYesterday
                  ? describeDelta(latestHour.avg, sameHourYesterday.avg)
                  : undefined
              }
              tooltip="Average number of people in the latest hour, from history. The live feed is not connected to this figure."
              onRetry={() => d.occupancy.refetch()}
            />
          </div>
          <div className="flex flex-1 sm:pl-[10%]">
            <Stat
              label="Today's Footfall"
              status={statusOf(d.todayFootfall)}
              value={formatCount(footfallToday)}
              delta={describeDelta(footfallToday, footfallYesterday)}
              tooltip="Entries so far today (site time), compared with the same time yesterday. Counts entries, not unique visitors."
              onRetry={() => d.todayFootfall.refetch()}
            />
          </div>
        </div>

        <div className="card flex p-5">
          <Stat
            label="Avg Dwell Time"
            status={statusOf(d.todayDwell)}
            value={dwellToday ? formatDwellDuration(dwellToday.avgDwellMinutes) : '--'}
            delta={
              dwellToday && dwellYesterday
                ? describeDelta(dwellToday.avgDwellMinutes, dwellYesterday.avgDwellMinutes)
                : undefined
            }
            tooltip={
              dwellToday?.dwellRecords === 0
                ? 'No completed visits yet today.'
                : dwellToday
                  ? `Based on ${formatCount(dwellToday.dwellRecords)} completed visits today.`
                  : undefined
            }
            onRetry={() => d.todayDwell.refetch()}
          />
        </div>
      </div>

      <div className="mt-4">
        <ChartCard
          title="Overall Occupancy"
          legend={[{ label: 'Occupancy', color: 'var(--color-primary)' }]}
          status={statusOf(d.occupancy)}
          isEmpty={occupancyEmpty}
          onRetry={() => d.occupancy.refetch()}
          // Shrinks on short desktop screens so the whole card fits without scrolling.
          bodyClassName="h-[350px] lg:h-[clamp(240px,calc(100vh-520px),350px)]"
        >
          <OccupancyChart
            buckets={occupancyBuckets}
            timeZone={d.timeZone}
            hourly={hourly}
            liveAt={liveAt}
          />
        </ChartCard>
      </div>

      <h3 className="mt-8 mb-4 text-[22px] font-medium">Demographics</h3>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,410px)_minmax(0,1fr)]">
        <ChartCard
          title="Chart of Demographics"
          status={statusOf(d.demographics)}
          isEmpty={demographicsEmpty}
          onRetry={() => d.demographics.refetch()}
          bodyClassName="h-[390px]"
        >
          <DemographicsSplit buckets={demographicsBuckets} />
        </ChartCard>

        <ChartCard
          title="Demographics Analysis"
          legend={[
            { label: 'Male', color: 'var(--color-male)' },
            { label: 'Female', color: 'var(--color-female)' },
          ]}
          status={statusOf(d.demographics)}
          isEmpty={demographicsEmpty}
          onRetry={() => d.demographics.refetch()}
          bodyClassName="h-[390px]"
        >
          <DemographicsTimeseries
            buckets={demographicsBuckets}
            timeZone={d.timeZone}
            hourly={hourly}
          />
        </ChartCard>
      </div>
    </div>
  )
}
