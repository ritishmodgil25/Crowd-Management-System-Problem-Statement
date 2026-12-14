import type { ReactNode } from 'react'
import type { QueryStatus } from './StatCard'

interface ChartCardProps {
  title: string
  status: QueryStatus
  isEmpty?: boolean
  onRetry?: () => void
  /** Dot legend shown at the top right. */
  legend?: ReadonlyArray<{ label: string; color: string }>
  bodyClassName?: string
  children: ReactNode
}

export default function ChartCard({
  title,
  status,
  isEmpty,
  onRetry,
  legend,
  bodyClassName = 'h-[350px]',
  children,
}: ChartCardProps) {
  return (
    <section aria-label={title} className="card flex min-w-0 flex-col p-5">
      <header className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <h3 className="text-lg font-medium">{title}</h3>
        {legend && (
          <ul className="flex gap-4 text-base text-muted">
            {legend.map((item) => (
              <li key={item.label} className="flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ background: item.color }}
                />
                {item.label}
              </li>
            ))}
          </ul>
        )}
      </header>

      <div className={`relative ${bodyClassName}`}>
        {status === 'loading' && (
          <div className="flex h-full items-center justify-center text-sm text-muted">Loading…</div>
        )}

        {status === 'error' && (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-sm text-down">
            <span>Couldn't load this chart.</span>
            {onRetry && (
              <button type="button" onClick={onRetry} className="underline">
                Retry
              </button>
            )}
          </div>
        )}

        {status === 'ready' && isEmpty && (
          <div className="flex h-full items-center justify-center text-center text-sm text-muted">
            No data in this range. Try a longer range.
          </div>
        )}

        {status === 'ready' && !isEmpty && children}
      </div>
    </section>
  )
}
