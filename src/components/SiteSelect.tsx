import { useSelectedSite } from '../hooks/useSelectedSite'
import { ChevronDownIcon, PinIcon } from './icons'

/** Site picker for the header. Every analytics page reads the site from the URL. */
export default function SiteSelect() {
  const { sites, site, sitesQuery, setSiteId } = useSelectedSite()

  if (sitesQuery.isError) {
    return <span className="text-sm text-red-700">Couldn't load sites</span>
  }

  return (
    <label className="relative flex min-w-0 items-center">
      <span className="sr-only">Site</span>
      <PinIcon className="pointer-events-none absolute left-3 h-5 w-5" />
      <select
        value={site?.siteId ?? ''}
        onChange={(e) => setSiteId(e.target.value)}
        disabled={sitesQuery.isPending || sites.length === 0}
        className="h-11 w-full max-w-72 min-w-0 appearance-none truncate rounded-lg border border-neutral-300 bg-white pr-10 pl-10 text-lg text-ink focus:ring-2 focus:ring-primary/40 focus:outline-none disabled:opacity-60"
      >
        {sitesQuery.isPending && <option value="">Loading…</option>}
        {sites.map((s) => (
          <option key={s.siteId} value={s.siteId}>
            {s.name}, {s.city}
          </option>
        ))}
      </select>
      <ChevronDownIcon className="pointer-events-none absolute right-3 h-5 w-5" />
    </label>
  )
}
