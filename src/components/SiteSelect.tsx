import { useSelectedSite } from '../hooks/useSelectedSite'

/** Site picker for the header. Every analytics page reads the site from the URL. */
export default function SiteSelect() {
  const { sites, site, sitesQuery, setSiteId } = useSelectedSite()

  if (sitesQuery.isError) {
    return <span className="text-sm text-red-700">Couldn't load sites</span>
  }

  return (
    <label className="flex items-center gap-2 text-sm text-slate-600">
      <span>Site</span>
      <select
        value={site?.siteId ?? ''}
        onChange={(e) => setSiteId(e.target.value)}
        disabled={sitesQuery.isPending || sites.length === 0}
        className="min-w-64 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-300 disabled:opacity-60"
      >
        {sitesQuery.isPending && <option value="">Loading…</option>}
        {sites.map((s) => (
          <option key={s.siteId} value={s.siteId}>
            {s.name}, {s.city}
          </option>
        ))}
      </select>
    </label>
  )
}
