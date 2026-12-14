import type { EntryExitRecord } from '../../types/api'
import { formatGender, formatLocalDateTime, formatMinutes } from '../../lib/format'

interface EntriesTableProps {
  records: EntryExitRecord[]
  /** True while a page change is loading. Rows from the previous page stay visible, dimmed. */
  dimmed?: boolean
}

const HEAD = 'px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500'
const CELL = 'px-4 py-3 text-sm text-slate-700 whitespace-nowrap'

export default function EntriesTable({ records, dimmed }: EntriesTableProps) {
  return (
    <div className="overflow-x-auto">
      <table
        className={`min-w-full divide-y divide-slate-200 transition-opacity ${dimmed ? 'opacity-50' : ''}`}
      >
        <caption className="sr-only">Visitor entries and exits, one row per visit</caption>
        <thead className="bg-slate-50">
          <tr>
            <th scope="col" className={HEAD}>
              Visitor
            </th>
            <th scope="col" className={HEAD}>
              Gender
            </th>
            <th scope="col" className={HEAD}>
              Zone
            </th>
            <th scope="col" className={HEAD}>
              Entry time
            </th>
            <th scope="col" className={HEAD}>
              Exit time
            </th>
            <th scope="col" className={HEAD}>
              Dwell time
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {records.map((r, i) => (
            <tr key={`${r.personId}-${r.entryUtc}-${i}`} className="hover:bg-slate-50">
              <td className={`${CELL} font-medium text-slate-900`}>{r.personName}</td>
              <td className={CELL}>{formatGender(r.gender)}</td>
              <td className={CELL}>{r.zoneName}</td>
              <td className={CELL}>{formatLocalDateTime(r.entryLocal)}</td>
              <td className={CELL}>
                {r.exitUtc === null ? (
                  <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200">
                    No exit recorded
                  </span>
                ) : (
                  formatLocalDateTime(r.exitLocal)
                )}
              </td>
              <td className={CELL}>
                {r.dwellMinutes === null ? '—' : formatMinutes(r.dwellMinutes)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
