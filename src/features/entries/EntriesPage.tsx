import Pagination from '../../components/Pagination'
import RangeSelect from '../../components/RangeSelect'
import { formatCount } from '../../lib/format'
import { PAGE_SIZES, type PageSize } from '../../lib/pagination'
import { useRangeParam } from '../../hooks/useRangeParam'
import { useSelectedSite } from '../../hooks/useSelectedSite'
import { usePageParams } from '../../hooks/usePageParams'
import EntriesTable from './EntriesTable'
import { useEntryExit } from './useEntryExit'

export default function EntriesPage() {
  const { site } = useSelectedSite()
  const { range, setRange } = useRangeParam()
  const { page, pageSize, setPage, setPageSize } = usePageParams()
  const query = useEntryExit(site?.siteId, range, page, pageSize)

  const data = query.data
  const records = data?.records ?? []
  const totalRecords = data?.totalRecords ?? 0
  const totalPages = data?.totalPages ?? 0
  // Use the page the rows actually belong to, which can lag the URL while the next page loads.
  const shownPage = data?.pageNumber ?? page
  const shownSize = data?.pageSize ?? pageSize
  const firstShown = records.length > 0 ? (shownPage - 1) * shownSize + 1 : 0
  const lastShown = firstShown > 0 ? firstShown + records.length - 1 : 0
  const pastLastPage = totalPages > 0 && page > totalPages

  const isLoading = query.isPending
  const isError = query.isError

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2
          className="text-2xl font-medium"
          title={site ? `${site.name} · ${site.timezone}` : undefined}
        >
          Crowd Entries
        </h2>
        <RangeSelect value={range} onChange={setRange} />
      </div>

      <p className="h-6 text-sm text-muted" aria-live="polite">
        {query.isFetching && !isLoading ? `Loading page ${page}…` : ''}
        {query.isPlaceholderData ? ' Updating…' : ''}
      </p>

      <section aria-label="Visit records" className="card overflow-hidden">
        {isLoading && (
          <p className="p-8 text-center text-sm text-muted">
            Fetching visits from the server. This can take 10 to 30 seconds.
          </p>
        )}

        {isError && (
          <div className="flex flex-col items-center gap-2 p-8 text-sm text-down">
            <span>Couldn't load visit records.</span>
            <button type="button" onClick={() => query.refetch()} className="underline">
              Retry
            </button>
          </div>
        )}

        {!isLoading && !isError && pastLastPage && (
          <div className="flex flex-col items-center gap-2 p-8 text-sm text-muted">
            <span>
              Page {formatCount(page)} is past the end. There are {formatCount(totalPages)} pages.
            </span>
            <button type="button" onClick={() => setPage(totalPages)} className="underline">
              Go to last page
            </button>
          </div>
        )}

        {!isLoading && !isError && !pastLastPage && records.length === 0 && (
          <p className="p-8 text-center text-sm text-muted">
            No visits in this range. Try a longer range.
          </p>
        )}

        {!isLoading && !isError && !pastLastPage && records.length > 0 && (
          <EntriesTable records={records} dimmed={query.isPlaceholderData} />
        )}
      </section>

      {!isLoading && !isError && (
        <div className="mt-5 grid items-center gap-3 md:grid-cols-[1fr_auto_1fr]">
          <span className="text-sm text-muted max-md:text-center">
            {firstShown > 0 &&
              `Showing ${formatCount(firstShown)}–${formatCount(lastShown)} of ${formatCount(totalRecords)} visits`}
          </span>
          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
            disabled={query.isFetching}
          />
          <label className="flex items-center justify-end gap-2 text-sm text-muted max-md:justify-center md:col-start-3">
            <span>Rows</span>
            <select
              value={pageSize}
              onChange={(e) => setPageSize(Number(e.target.value) as PageSize)}
              className="rounded border border-neutral-300 bg-white px-2 py-1 text-sm text-ink focus:ring-2 focus:ring-primary/40 focus:outline-none"
            >
              {PAGE_SIZES.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}
    </div>
  )
}
