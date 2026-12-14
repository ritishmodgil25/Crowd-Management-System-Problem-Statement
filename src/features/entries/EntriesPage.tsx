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
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold">Crowd entries</h2>
          {site && (
            <p className="mt-1 text-sm text-slate-500">
              {site.name} · {site.timezone}
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <RangeSelect value={range} onChange={setRange} />
          <label className="flex items-center gap-2 text-sm text-slate-600">
            <span>Rows</span>
            <select
              value={pageSize}
              onChange={(e) => setPageSize(Number(e.target.value) as PageSize)}
              className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-300"
            >
              {PAGE_SIZES.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {query.isFetching && !isLoading && (
        <p className="text-sm text-slate-500">Loading page {page}…</p>
      )}

      <section
        aria-label="Visit records"
        className="overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-slate-200"
      >
        {isLoading && (
          <p className="p-8 text-center text-sm text-slate-500">
            Fetching visits from the server. This can take 10 to 30 seconds.
          </p>
        )}

        {isError && (
          <div className="flex flex-col items-center gap-2 p-8 text-sm text-red-700">
            <span>Couldn't load visit records.</span>
            <button type="button" onClick={() => query.refetch()} className="underline">
              Retry
            </button>
          </div>
        )}

        {!isLoading && !isError && pastLastPage && (
          <div className="flex flex-col items-center gap-2 p-8 text-sm text-slate-600">
            <span>
              Page {formatCount(page)} is past the end. There are {formatCount(totalPages)} pages.
            </span>
            <button type="button" onClick={() => setPage(totalPages)} className="underline">
              Go to last page
            </button>
          </div>
        )}

        {!isLoading && !isError && !pastLastPage && records.length === 0 && (
          <p className="p-8 text-center text-sm text-slate-500">
            No visits in this range. Try a longer range.
          </p>
        )}

        {!isLoading && !isError && !pastLastPage && records.length > 0 && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3 text-sm text-slate-600">
              <span>
                Showing {formatCount(firstShown)}–{formatCount(lastShown)} of{' '}
                {formatCount(totalRecords)} visits
              </span>
              {query.isPlaceholderData && <span className="text-slate-400">Updating…</span>}
            </div>
            <EntriesTable records={records} dimmed={query.isPlaceholderData} />
          </>
        )}
      </section>

      {!isLoading && !isError && totalPages > 1 && (
        <div className="flex justify-end">
          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
            disabled={query.isFetching}
          />
        </div>
      )}
    </div>
  )
}
