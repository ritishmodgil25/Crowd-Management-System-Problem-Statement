/**
 * Time windows for analytics queries.
 *
 * "Today" and "yesterday" are the site's local calendar days (site.timezone),
 * not the browser's. Intl does the zone math, so no date library is needed.
 * All returned values are UTC epoch milliseconds, which is what the API expects.
 */

const HOUR_MS = 60 * 60 * 1000
const DAY_MS = 24 * HOUR_MS

export type RangePreset = 'last24h' | 'last7d' | 'last60d'

export const RANGE_OPTIONS: ReadonlyArray<{ value: RangePreset; label: string; ms: number }> = [
  { value: 'last24h', label: 'Last 24 hours', ms: DAY_MS },
  { value: 'last7d', label: 'Last 7 days', ms: 7 * DAY_MS },
  // The demo dataset sits roughly 30 to 120 days back, so this is the default view.
  { value: 'last60d', label: 'Last 60 days', ms: 60 * DAY_MS },
]

export const DEFAULT_RANGE: RangePreset = 'last60d'

/** Queries are keyed on snapped time so they are not refetched on every render. */
const SNAP_MS = 5 * 60 * 1000

export interface UtcRange {
  fromUtc: number
  toUtc: number
}

export function snapNow(nowMs: number = Date.now()): number {
  return Math.floor(nowMs / SNAP_MS) * SNAP_MS
}

interface LocalParts {
  year: number
  month: number
  day: number
  hour: number
  minute: number
  second: number
}

function localParts(timeZone: string, utcMs: number): LocalParts {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
  })
  const values: Record<string, number> = {}
  for (const part of formatter.formatToParts(new Date(utcMs))) {
    if (part.type !== 'literal') values[part.type] = Number(part.value)
  }
  return values as unknown as LocalParts
}

/** Offset of `timeZone` from UTC at the given instant, in milliseconds. */
function tzOffsetMs(timeZone: string, utcMs: number): number {
  const p = localParts(timeZone, utcMs)
  const asIfUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second)
  const wholeSecond = utcMs - (((utcMs % 1000) + 1000) % 1000)
  return asIfUtc - wholeSecond
}

/** UTC instant at which the local calendar day containing `utcMs` starts. */
export function localMidnightUtc(timeZone: string, utcMs: number): number {
  const p = localParts(timeZone, utcMs)
  const guess = Date.UTC(p.year, p.month - 1, p.day)
  // Two passes so a DST transition near midnight still lands on the right instant.
  const firstOffset = tzOffsetMs(timeZone, guess)
  const secondOffset = tzOffsetMs(timeZone, guess - firstOffset)
  return guess - secondOffset
}

export function presetRange(preset: RangePreset, nowMs: number): UtcRange {
  const option = RANGE_OPTIONS.find((o) => o.value === preset) ?? RANGE_OPTIONS[0]
  return { fromUtc: nowMs - option.ms, toUtc: nowMs }
}

/**
 * Today so far, and the same stretch of yesterday.
 * Comparing against the same time of day avoids judging a partial day against a full one.
 */
export function todayVsSameTimeYesterday(
  timeZone: string,
  nowMs: number,
): { today: UtcRange; yesterday: UtcRange } {
  const todayStart = localMidnightUtc(timeZone, nowMs)
  const yesterdayStart = localMidnightUtc(timeZone, todayStart - 12 * HOUR_MS)
  const yesterdayEnd = Math.min(nowMs - DAY_MS, todayStart)
  return {
    today: { fromUtc: todayStart, toUtc: nowMs },
    yesterday: { fromUtc: yesterdayStart, toUtc: Math.max(yesterdayStart, yesterdayEnd) },
  }
}
