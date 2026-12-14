import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { fetchEntryExit } from '../../api/analytics'
import { presetRange, snapNow, type RangePreset } from '../../lib/timeRanges'

/**
 * One page of entry/exit records for a site and range.
 * Previous page stays on screen while the next one loads, so paging does not flash.
 */
export function useEntryExit(
  siteId: string | undefined,
  range: RangePreset,
  pageNumber: number,
  pageSize: number,
) {
  const window = presetRange(range, snapNow())

  return useQuery({
    queryKey: [
      'analytics',
      'entry-exit',
      siteId,
      window.fromUtc,
      window.toUtc,
      pageNumber,
      pageSize,
    ],
    queryFn: () =>
      fetchEntryExit({
        siteId: siteId!,
        fromUtc: window.fromUtc,
        toUtc: window.toUtc,
        pageNumber,
        pageSize,
      }),
    enabled: !!siteId,
    placeholderData: keepPreviousData,
  })
}
