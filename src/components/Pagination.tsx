import { pageWindow } from '../lib/pagination'

interface PaginationProps {
  page: number
  totalPages: number
  onPageChange: (page: number) => void
  disabled?: boolean
}

const BUTTON =
  'min-w-9 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50'

export default function Pagination({ page, totalPages, onPageChange, disabled }: PaginationProps) {
  if (totalPages <= 1) return null
  const items = pageWindow(page, totalPages)

  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center gap-1.5">
      <button
        type="button"
        className={BUTTON}
        onClick={() => onPageChange(page - 1)}
        disabled={disabled || page <= 1}
      >
        Previous
      </button>

      {items.map((item, i) =>
        item === null ? (
          <span key={`gap-${i}`} className="px-1 text-sm text-slate-400" aria-hidden="true">
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            className={`${BUTTON} ${item === page ? 'bg-slate-900 text-white hover:bg-slate-800' : ''}`}
            onClick={() => onPageChange(item)}
            disabled={disabled}
            aria-current={item === page ? 'page' : undefined}
            aria-label={`Page ${item}`}
          >
            {item}
          </button>
        ),
      )}

      <button
        type="button"
        className={BUTTON}
        onClick={() => onPageChange(page + 1)}
        disabled={disabled || page >= totalPages}
      >
        Next
      </button>
    </nav>
  )
}
