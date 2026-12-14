import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import SiteSelect from './SiteSelect'
import LiveStatusBadge from './LiveStatusBadge'
import { useLiveConnection } from '../features/live/useLiveConnection'

const NAV_ITEMS = [
  { to: '/', label: 'Overview', end: true },
  { to: '/entries', label: 'Crowd entries', end: false },
]

/** Shell for signed-in pages: sidebar navigation, header with sign-out, and the page outlet. */
export default function AppLayout() {
  const { isAuthenticated, userLabel, signOut } = useAuth()
  const { status: liveStatus } = useLiveConnection(isAuthenticated)

  return (
    <div className="flex min-h-screen bg-slate-100 text-slate-900">
      <aside className="flex w-60 shrink-0 flex-col border-r border-slate-200 bg-white">
        <div className="px-5 py-5 text-lg font-semibold">Crowd Management</div>
        <nav aria-label="Main" className="flex-1 space-y-1 px-3">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `block rounded-md px-3 py-2 text-sm font-medium ${
                  isActive ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-100'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-6 py-3">
          <SiteSelect />
          <div className="flex items-center gap-4">
            <LiveStatusBadge status={liveStatus} />
            {userLabel && <span className="text-sm text-slate-600">{userLabel}</span>}
            <button
              type="button"
              onClick={signOut}
              className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Sign out
            </button>
          </div>
        </header>

        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
