export type DeltaDirection = 'up' | 'down' | 'flat' | 'new'

export interface Delta {
  direction: DeltaDirection
  text: string
}

export function formatCount(value: number): string {
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(value)
}

export function formatMinutes(value: number): string {
  return `${value.toFixed(1)} min`
}

/**
 * Comparison against yesterday's value for the same time window.
 * A zero baseline has no meaningful percentage, so it is reported as "new" or "no change".
 */
export function describeDelta(current: number, previous: number): Delta {
  if (previous === 0) {
    return current === 0
      ? { direction: 'flat', text: 'No change vs same time yesterday' }
      : { direction: 'new', text: 'No entries at this time yesterday' }
  }
  const pct = ((current - previous) / previous) * 100
  if (Math.abs(pct) < 0.5) {
    return { direction: 'flat', text: 'Same as same time yesterday' }
  }
  const up = pct > 0
  return {
    direction: up ? 'up' : 'down',
    text: `${up ? '▲' : '▼'} ${Math.abs(pct).toFixed(0)}% vs same time yesterday`,
  }
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/**
 * The API's `entryLocal` / `exitLocal` are already in site time: "dd/mm/yyyy HH:mm:ss".
 * Shown as "30 Oct 2026, 19:36". Anything unexpected is returned as-is rather than guessed at.
 */
export function formatLocalDateTime(local: string | null): string {
  if (!local) return '—'
  const match = /^(\d{2})\/(\d{2})\/(\d{4}) (\d{2}:\d{2})/.exec(local)
  if (!match) return local
  const [, day, month, year, time] = match
  const monthName = MONTHS[Number(month) - 1]
  return monthName ? `${Number(day)} ${monthName} ${year}, ${time}` : local
}

/** "male" -> "Male". Unknown values pass through unchanged. */
export function formatGender(gender: string): string {
  return gender ? gender.charAt(0).toUpperCase() + gender.slice(1) : '—'
}

/** Formats an epoch-ms instant in the site's timezone. Used for axis ticks. */
export function makeTimeFormatter(timeZone: string, withTime = true): (utcMs: number) => string {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    day: '2-digit',
    month: 'short',
    ...(withTime ? { hour: '2-digit', minute: '2-digit', hour12: false } : {}),
  })
  return (utcMs: number) => formatter.format(new Date(utcMs))
}
