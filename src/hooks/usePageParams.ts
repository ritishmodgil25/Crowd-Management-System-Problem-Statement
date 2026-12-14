import { useSearchParams } from 'react-router-dom'
import { DEFAULT_PAGE_SIZE, PAGE_SIZES, type PageSize } from '../lib/pagination'

/** Page number and page size, stored in the `page` and `size` URL parameters. */
export function usePageParams() {
  const [params, setParams] = useSearchParams()

  const parsedPage = Number(params.get('page'))
  const page = Number.isInteger(parsedPage) && parsedPage >= 1 ? parsedPage : 1

  const parsedSize = Number(params.get('size'))
  const pageSize: PageSize = (PAGE_SIZES as readonly number[]).includes(parsedSize)
    ? (parsedSize as PageSize)
    : DEFAULT_PAGE_SIZE

  function update(mutate: (next: URLSearchParams) => void) {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        mutate(next)
        return next
      },
      { replace: false },
    )
  }

  function setPage(next: number) {
    update((p) => {
      if (next <= 1) p.delete('page')
      else p.set('page', String(next))
    })
  }

  function setPageSize(next: PageSize) {
    update((p) => {
      p.set('size', String(next))
      p.delete('page') // back to the first page when the size changes
    })
  }

  return { page, pageSize, setPage, setPageSize }
}
