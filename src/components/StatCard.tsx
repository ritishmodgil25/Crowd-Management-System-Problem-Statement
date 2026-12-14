import type { Delta } from '../lib/format'
import { TrendIcon } from './icons'

export type QueryStatus = 'loading' | 'error' | 'ready'

interface StatProps {
  label: string
  value: string
  status: QueryStatus
  delta?: Delta
  /** Small grey qualifier under the label, e.g. to say a figure is not live. */
  hint?: string
  /** Extra context shown on hover. */
  tooltip?: string
  onRetry?: () => void
}

const DELTA_COLOR: Record<Delta['direction'], string> = {
  up: 'text-up',
  down: 'text-down',
  flat: 'text-neutral-400',
  new: 'text-neutral-400',
}

/** One figure inside a summary card. */
export default function Stat({ label, value, status, delta, hint, tooltip, onRetry }: StatProps) {
  return (
    <section aria-label={label} title={tooltip} className="min-h-[130px] min-w-0 flex-1">
      <h3 className="text-lg font-medium">
        {label}
        {hint && <span className="ml-2 text-xs font-normal text-muted">{hint}</span>}
      </h3>

      {status === 'loading' && <p className="mt-3 text-sm text-muted">Loading…</p>}

      {status === 'error' && (
        <div className="mt-3 text-sm text-down">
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
          <p className="mt-3 text-[28px] leading-none font-semibold">{value}</p>
          {delta && (
            <div className="mt-5">
              <TrendIcon
                className={DELTA_COLOR[delta.direction]}
                down={delta.direction === 'down'}
                flat={delta.direction === 'flat' || delta.direction === 'new'}
              />
              <p className="mt-1 text-base text-neutral-700">{delta.text}</p>
            </div>
          )}
        </>
      )}
    </section>
  )
}
