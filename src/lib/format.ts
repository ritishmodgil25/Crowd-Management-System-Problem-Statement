export type DeltaDirection = 'up' | 'down' | 'flat' | 'new'

export interface Delta {
  direction: DeltaDirection
  text: string
}

export function formatCount(value: number): string {
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(value)
}

const pad2 = (n: number) => String(n).padStart(2, '0')

/** Average dwell for a summary card: 8.5 minutes -> "08min 30sec". */
export function formatDwellDuration(minutes: number): string {
  const totalSeconds = Math.round(minutes * 60)
  return `${pad2(Math.floor(totalSeconds / 60))}min ${pad2(totalSeconds % 60)}sec`
}

/** Dwell for a table row, as hours:minutes: 20 -> "00:20". */
export function formatDwellClock(minutes: number): string {
  const total = Math.round(minutes)
  return `${pad2(Math.floor(total / 60))}:${pad2(total % 60)}`
}

/**
 * Comparison against yesterday's value for the same time window.
 * A zero baseline has no meaningful percentage, so it gets its own wording.
 */
export function describeDelta(current: number, previous: number): Delta {
  if (previous === 0) {
    return current === 0
      ? { direction: 'flat', text: 'No change from yesterday' }
      : { direction: 'new', text: 'No data for yesterday' }
  }
  const pct = ((current - previous) / previous) * 100
  if (Math.abs(pct) < 0.5) {
    return { direction: 'flat', text: 'Same as yesterday' }
  }
  const up = pct > 0
  return {
    direction: up ? 'up' : 'down',
    text: `${Math.abs(pct).toFixed(0)}% ${up ? 'More' : 'Less'} than yesterday`,
  }
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/**
 * The API's `entryLocal` / `exitLocal` are already in site time: "dd/mm/yyyy HH:mm:ss".
 * Shown as "30 Oct 2026, 19:36". Anything unexpected is returned as-is rather than guessed at.
 */
export function formatLocalDateTime(local: string | null): string {
  if (!local) return '--'
  const match = /^(\d{2})\/(\d{2})\/(\d{4}) (\d{2}:\d{2})/.exec(local)
  if (!match) return local
  const [, day, month, year, time] = match
  const monthName = MONTHS[Number(month) - 1]
  return monthName ? `${Number(day)} ${monthName} ${year}, ${time}` : local
}

/** Time of day from the API's local string: "30/10/2026 19:36:04" -> "7:36 PM". */
export function formatTimeOfDay(local: string | null): string {
  if (!local) return '--'
  const match = / (\d{2}):(\d{2})/.exec(local)
  if (!match) return local
  const hour = Number(match[1])
  return `${hour % 12 || 12}:${match[2]} ${hour < 12 ? 'AM' : 'PM'}`
}

/** "male" -> "Male". Unknown values pass through unchanged. */
export function formatGender(gender: string): string {
  return gender ? gender.charAt(0).toUpperCase() + gender.slice(1) : '--'
}

/** Up to two initials, for the avatar that stands in for a photo. */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return '?'
  const last = words.length > 1 ? words[words.length - 1][0] : ''
  return (words[0][0] + last).toUpperCase()
}

/**
 * Chart axis labels in the site's timezone.
 * `hourly` gives "8:00"; otherwise the day, "12 Oct".
 */
export function makeAxisFormatter(timeZone: string, hourly: boolean): (utcMs: number) => string {
  const formatter = new Intl.DateTimeFormat(
    'en-GB',
    hourly
      ? { timeZone, hour: 'numeric', minute: '2-digit', hourCycle: 'h23' }
      : { timeZone, day: 'numeric', month: 'short' },
  )
  return (utcMs: number) => {
    const text = formatter.format(new Date(utcMs))
    return hourly ? text.replace(/^0(?=\d:)/, '') : text
  }
}
