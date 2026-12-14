import type { EntryExitRecord } from '../../types/api'
import {
  formatDwellClock,
  formatGender,
  formatLocalDateTime,
  formatTimeOfDay,
  initials,
} from '../../lib/format'

interface EntriesTableProps {
  records: EntryExitRecord[]
  /** True while a page change is loading. Rows from the previous page stay visible, dimmed. */
  dimmed?: boolean
}

const HEAD = 'px-7 py-6 text-left text-base font-semibold text-ink'
const CELL = 'px-7 py-[14px] text-base text-muted whitespace-nowrap'

/** "--" for a value that was never recorded, with the reason on hover and for screen readers. */
function Missing() {
  return (
    <span title="No exit recorded">
      <span aria-hidden="true">--</span>
      <span className="sr-only">No exit recorded</span>
    </span>
  )
}

export default function EntriesTable({ records, dimmed }: EntriesTableProps) {
  return (
    <div className="relative overflow-x-auto">
      <table
        className={`w-full min-w-[860px] table-fixed transition-opacity ${dimmed ? 'opacity-50' : ''}`}
      >
        <caption className="sr-only">Visitor entries and exits, one row per visit</caption>
        <thead className="bg-table-head">
          <tr>
            <th scope="col" className={`${HEAD} w-[26%]`}>
              Name
            </th>
            <th scope="col" className={`${HEAD} w-[14%]`}>
              Sex
            </th>
            <th scope="col" className={HEAD}>
              Entry
            </th>
            <th scope="col" className={HEAD}>
              Exit
            </th>
            <th scope="col" className={HEAD}>
              Dwell Time
            </th>
          </tr>
        </thead>
        <tbody>
          {records.map((r, i) => (
            <tr
              key={`${r.personId}-${r.entryUtc}-${i}`}
              className="border-t border-row-border bg-white hover:bg-neutral-50"
            >
              <td className={CELL}>
                <span className="flex items-center gap-2.5" title={`Zone: ${r.zoneName}`}>
                  <span
                    aria-hidden="true"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-female text-xs font-semibold text-brand-deep"
                  >
                    {initials(r.personName)}
                  </span>
                  <span className="truncate">{r.personName}</span>
                </span>
              </td>
              <td className={CELL}>{formatGender(r.gender)}</td>
              <td className={CELL} title={formatLocalDateTime(r.entryLocal)}>
                {formatTimeOfDay(r.entryLocal)}
              </td>
              <td className={CELL}>
                {r.exitUtc === null ? (
                  <Missing />
                ) : (
                  <span title={formatLocalDateTime(r.exitLocal)}>
                    {formatTimeOfDay(r.exitLocal)}
                  </span>
                )}
              </td>
              <td className={CELL}>
                {r.dwellMinutes === null ? <Missing /> : formatDwellClock(r.dwellMinutes)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
