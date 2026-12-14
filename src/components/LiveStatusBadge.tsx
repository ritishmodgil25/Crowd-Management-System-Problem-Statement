import type { LiveStatus } from '../features/live/useLiveConnection'

const LABEL: Record<LiveStatus, string> = {
  idle: 'Live off',
  connecting: 'Connecting…',
  connected: 'Live',
  disconnected: 'Reconnecting…',
  error: 'Live unavailable',
}

const DOT: Record<LiveStatus, string> = {
  idle: 'bg-slate-400',
  connecting: 'bg-amber-400',
  connected: 'bg-emerald-500',
  disconnected: 'bg-amber-400',
  error: 'bg-red-500',
}

export default function LiveStatusBadge({ status }: { status: LiveStatus }) {
  return (
    <span
      role="status"
      aria-live="polite"
      className="flex items-center gap-2 text-sm text-slate-600"
    >
      <span className={`h-2.5 w-2.5 rounded-full ${DOT[status]}`} aria-hidden="true" />
      {LABEL[status]}
    </span>
  )
}
