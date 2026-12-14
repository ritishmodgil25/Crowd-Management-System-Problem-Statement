import type { Delta } from '../lib/format'

export type QueryStatus = 'loading' | 'error' | 'ready'

interface StatCardProps {
  label: string
  value: string
  status: QueryStatus
  delta?: Delta
  note?: string
  onRetry?: () => void
}

const DELTA_CLASS: Record<Delta['direction'], string> = {
  up: 'text-emerald-700',
  down: 'text-red-700',
  flat: 'text-slate-500',
  new: 'text-slate-500',
}

export default function StatCard({ label, value, status, delta, note, onRetry }: StatCardProps) {
  return (
    <section
      aria-label={label}
      className="flex min-h-36 flex-col rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200"
    >
      <h3 className="text-sm font-medium text-slate-600">{label}</h3>

      {status === 'loading' && <p className="mt-3 text-sm text-slate-400">Loading…</p>}

      {status === 'error' && (
        <div className="mt-3 text-sm text-red-700">
          Couldn't load this figure.{' '}
          {onRetry && (
            <button type="button" onClick={onRetry} className="underline">
              Retry
            </button>
          )}
        </div>
      )}

      {status === 'ready' && (
        <>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">{value}</p>
          {delta && <p className={`mt-2 text-sm ${DELTA_CLASS[delta.direction]}`}>{delta.text}</p>}
          {note && <p className="mt-auto pt-3 text-xs text-slate-500">{note}</p>}
        </>
      )}
    </section>
  )
}
