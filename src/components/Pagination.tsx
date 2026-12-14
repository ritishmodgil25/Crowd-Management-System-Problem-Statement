import { pageWindow } from '../lib/pagination'
import { ChevronLeftIcon, ChevronRightIcon } from './icons'

interface PaginationProps {
  page: number
  totalPages: number
  onPageChange: (page: number) => void
  disabled?: boolean
}

const BUTTON =
  'flex h-9 min-w-9 items-center justify-center rounded px-1.5 text-base text-ink hover:bg-black/5 disabled:cursor-not-allowed disabled:opacity-40'

export default function Pagination({ page, totalPages, onPageChange, disabled }: PaginationProps) {
  if (totalPages <= 1) return null
  const items = pageWindow(page, totalPages)

  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-center gap-1.5">
      <button
        type="button"
        className={BUTTON}
        onClick={() => onPageChange(page - 1)}
        disabled={disabled || page <= 1}
      >
        <ChevronLeftIcon className="h-5 w-5" />
        <span className="sr-only">Previous</span>
      </button>

      {items.map((item, i) =>
        item === null ? (
          <span
            key={`gap-${i}`}
            aria-hidden="true"
            className="flex h-8 w-8 items-center justify-center rounded border border-neutral-400 text-sm"
          >
            ...
          </span>
        ) : (
          <button
            key={item}
            type="button"
            className={`${BUTTON} relative ${
              item === page
                ? 'font-medium after:absolute after:inset-x-2 after:bottom-0 after:h-[3px] after:rounded after:bg-primary disabled:opacity-100'
                : ''
            }`}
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
        <span className="sr-only">Next</span>
        <ChevronRightIcon className="h-5 w-5" />
      </button>
    </nav>
  )
}
