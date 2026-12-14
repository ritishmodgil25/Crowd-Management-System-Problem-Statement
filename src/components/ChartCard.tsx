import type { ReactNode } from 'react'
import type { QueryStatus } from './StatCard'

interface ChartCardProps {
  title: string
  subtitle?: string
  status: QueryStatus
  isEmpty?: boolean
  onRetry?: () => void
  children: ReactNode
}

export default function ChartCard({
  title,
  subtitle,
  status,
  isEmpty,
  onRetry,
  children,
}: ChartCardProps) {
  return (
    <section
      aria-label={title}
      className="flex flex-col rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200"
    >
      <header className="mb-4">
        <h3 className="text-base font-semibold text-slate-900">{title}</h3>
        {subtitle && <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>}
      </header>

      <div className="relative h-72">
        {status === 'loading' && (
          <div className="flex h-full items-center justify-center text-sm text-slate-400">
            Loading…
          </div>
        )}

        {status === 'error' && (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-sm text-red-700">
            <span>Couldn't load this chart.</span>
            {onRetry && (
              <button type="button" onClick={onRetry} className="underline">
                Retry
              </button>
            )}
          </div>
        )}

        {status === 'ready' && isEmpty && (
          <div className="flex h-full items-center justify-center text-center text-sm text-slate-500">
            No data in this range. Try a longer range.
          </div>
        )}

        {status === 'ready' && !isEmpty && children}
      </div>
    </section>
  )
}
