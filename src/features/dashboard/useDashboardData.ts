import { useQuery } from '@tanstack/react-query'
import { fetchDemographics, fetchDwell, fetchFootfall, fetchOccupancy } from '../../api/analytics'
import type { AnalyticsRangeRequest, Site } from '../../types/api'
import {
  presetRange,
  snapNow,
  todayVsSameTimeYesterday,
  type RangePreset,
  type UtcRange,
} from '../../lib/timeRanges'

function requestFor(siteId: string, window: UtcRange): AnalyticsRangeRequest {
  return { siteId, fromUtc: window.fromUtc, toUtc: window.toUtc }
}

function useFootfallWindow(siteId: string | undefined, window: UtcRange) {
  return useQuery({
    queryKey: ['analytics', 'footfall', siteId, window.fromUtc, window.toUtc],
    queryFn: () => fetchFootfall(requestFor(siteId!, window)),
    enabled: !!siteId,
    select: (data) => data.footfall,
  })
}

function useDwellWindow(siteId: string | undefined, window: UtcRange) {
  return useQuery({
    queryKey: ['analytics', 'dwell', siteId, window.fromUtc, window.toUtc],
    queryFn: () => fetchDwell(requestFor(siteId!, window)),
    enabled: !!siteId,
  })
}

/**
 * All Overview queries for one site.
 * Summary cards compare today with the same time yesterday, in the site's timezone.
 * Charts use the selected range.
 */
export function useDashboardData(site: Site | undefined, range: RangePreset) {
  const siteId = site?.siteId
  const timeZone = site?.timezone ?? 'UTC'
  const now = snapNow()
  const windows = todayVsSameTimeYesterday(timeZone, now)
  const chartRange = presetRange(range, now)

  const todayFootfall = useFootfallWindow(siteId, windows.today)
  const yesterdayFootfall = useFootfallWindow(siteId, windows.yesterday)
  const todayDwell = useDwellWindow(siteId, windows.today)
  const yesterdayDwell = useDwellWindow(siteId, windows.yesterday)

  const occupancy = useQuery({
    queryKey: ['analytics', 'occupancy', siteId, chartRange.fromUtc, chartRange.toUtc],
    queryFn: () => fetchOccupancy(requestFor(siteId!, chartRange)),
    enabled: !!siteId,
  })

  const demographics = useQuery({
    queryKey: ['analytics', 'demographics', siteId, chartRange.fromUtc, chartRange.toUtc],
    queryFn: () => fetchDemographics(requestFor(siteId!, chartRange)),
    enabled: !!siteId,
  })

  return {
    timeZone,
    windows,
    todayFootfall,
    yesterdayFootfall,
    todayDwell,
    yesterdayDwell,
    occupancy,
    demographics,
  }
}
