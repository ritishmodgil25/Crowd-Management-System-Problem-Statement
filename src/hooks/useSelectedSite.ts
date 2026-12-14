import { useQuery } from '@tanstack/react-query'
import { useSearchParams } from 'react-router-dom'
import { fetchSites } from '../api/analytics'
import type { Site } from '../types/api'

const SITES_KEY = ['sites'] as const

/** Site list, shared by every component that calls this hook (React Query dedupes it). */
export function useSites() {
  return useQuery({
    queryKey: SITES_KEY,
    queryFn: fetchSites,
    staleTime: 5 * 60_000,
  })
}

/**
 * The site in use. Stored in the `site` URL parameter, so a view can be shared and survives
 * a refresh. Falls back to the first site when the parameter is missing or unknown.
 */
export function useSelectedSite() {
  const sitesQuery = useSites()
  const [params, setParams] = useSearchParams()
  const sites: Site[] = sitesQuery.data ?? []

  const requested = params.get('site')
  const site = sites.find((s) => s.siteId === requested) ?? sites[0]

  function setSiteId(siteId: string) {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.set('site', siteId)
        next.delete('page') // a different site has different pages
        return next
      },
      { replace: true },
    )
  }

  return { sites, site, sitesQuery, setSiteId }
}
