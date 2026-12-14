/** Page numbers to show, with `null` marking a gap ("…"). Always includes the first and last page. */
export function pageWindow(current: number, total: number, radius = 1): (number | null)[] {
  if (total <= 0) return []
  const pages = new Set<number>([1, total])
  for (let p = current - radius; p <= current + radius; p++) {
    if (p >= 1 && p <= total) pages.add(p)
  }
  const sorted = [...pages].sort((a, b) => a - b)
  const out: (number | null)[] = []
  let prev = 0
  for (const p of sorted) {
    if (p - prev > 1) out.push(null)
    out.push(p)
    prev = p
  }
  return out
}

export const PAGE_SIZES = [25, 50, 100] as const
export type PageSize = (typeof PAGE_SIZES)[number]
export const DEFAULT_PAGE_SIZE: PageSize = 50
