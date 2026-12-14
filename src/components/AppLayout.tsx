import { useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import SiteSelect from './SiteSelect'
import LiveStatusBadge from './LiveStatusBadge'
import { useLiveConnection } from '../features/live/useLiveConnection'
import {
  BellIcon,
  EntriesIcon,
  HomeIcon,
  MenuIcon,
  PowerIcon,
  TrianglePattern,
  Wordmark,
} from './icons'

const NAV_ITEMS = [
  { to: '/', label: 'Overview', end: true, Icon: HomeIcon },
  { to: '/entries', label: 'Crowd Entries', end: false, Icon: EntriesIcon },
]

const SIDEBAR_BACKGROUND =
  'linear-gradient(180deg, var(--color-side-top) 0%, var(--color-side-upper) 28%, var(--color-side-mid) 55%, var(--color-side-lower) 78%, var(--color-side-bottom) 100%)'

/**
 * Shell for signed-in pages: collapsible sidebar, top bar and the page outlet.
 * Below 1024px the sidebar is a drawer behind the hamburger; above it, the hamburger
 * switches between the full sidebar and an icon rail.
 */
export default function AppLayout() {
  const { isAuthenticated, userLabel, signOut } = useAuth()
  const { status: liveStatus } = useLiveConnection(isAuthenticated)
  const location = useLocation()

  const [collapsed, setCollapsed] = useState(false)
  // Remember which page the drawer was opened on, so navigating closes it.
  const [drawerPath, setDrawerPath] = useState<string | null>(null)
  const drawerOpen = drawerPath === location.pathname

  function toggle() {
    if (window.matchMedia('(min-width: 1024px)').matches) setCollapsed((c) => !c)
    else setDrawerPath(drawerOpen ? null : location.pathname)
  }

  const avatarLetter = userLabel?.charAt(0).toUpperCase() ?? 'U'

  return (
    <div className="flex min-h-screen bg-page">
      {drawerOpen && (
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setDrawerPath(null)}
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex h-screen w-[300px] shrink-0 flex-col overflow-hidden text-white transition-[width,transform] duration-200 lg:sticky lg:top-0 lg:translate-x-0 ${
          drawerOpen ? 'translate-x-0' : '-translate-x-full max-lg:invisible'
        } ${collapsed ? 'lg:w-20' : 'lg:w-60 2xl:w-[300px]'}`}
        style={{ background: SIDEBAR_BACKGROUND }}
      >
        <TrianglePattern className="pointer-events-none absolute inset-x-0 bottom-0 h-3/4 w-full" />

        <div
          className={`relative flex h-20 items-center ${collapsed ? 'lg:flex-col lg:justify-center lg:gap-1' : ''} justify-between px-6`}
        >
          <div className={collapsed ? 'lg:hidden' : ''}>
            <Wordmark />
          </div>
          <button
            type="button"
            onClick={toggle}
            aria-label="Toggle sidebar"
            aria-expanded={drawerOpen || !collapsed}
            className="rounded p-1 hover:bg-white/10"
          >
            <MenuIcon />
          </button>
        </div>

        <nav aria-label="Main" className="relative mt-4 flex-1 space-y-2 px-4">
          {NAV_ITEMS.map(({ to, label, end, Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              title={label}
              className={({ isActive }) =>
                `relative flex h-[62px] items-center gap-5 overflow-hidden rounded px-5 text-lg ${
                  collapsed ? 'lg:justify-center lg:px-0' : ''
                } ${
                  isActive
                    ? 'bg-white/28 before:absolute before:inset-y-2.5 before:left-0 before:w-2 before:rounded-r-full before:bg-white'
                    : 'hover:bg-white/10'
                }`
              }
            >
              <Icon className="shrink-0" />
              <span className={collapsed ? 'lg:sr-only' : ''}>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="relative px-4 pb-8">
          <button
            type="button"
            onClick={signOut}
            title="Logout"
            className={`flex w-full items-center gap-5 rounded px-5 py-3 text-lg hover:bg-white/10 ${
              collapsed ? 'lg:justify-center lg:px-0' : ''
            }`}
          >
            <PowerIcon className="shrink-0" />
            <span className={collapsed ? 'lg:sr-only' : ''}>Logout</span>
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex min-h-20 flex-wrap items-center justify-between gap-x-6 gap-y-3 bg-white px-4 py-3 lg:px-4">
          <div className="flex min-w-0 items-center gap-4 lg:gap-7">
            <button
              type="button"
              onClick={toggle}
              aria-label="Toggle sidebar"
              className="rounded p-1 text-ink hover:bg-black/5 lg:hidden"
            >
              <MenuIcon />
            </button>
            <h1 className="text-[22px] font-medium whitespace-nowrap max-sm:hidden">
              Crowd Solutions
            </h1>
            <span className="h-7 w-px bg-neutral-300 max-sm:hidden" aria-hidden="true" />
            <SiteSelect />
          </div>

          <div className="ml-auto flex items-center gap-4 xl:gap-7">
            <LiveStatusBadge status={liveStatus} />

            {/* Visual only: language switching and notifications are out of scope. */}
            <div
              aria-hidden="true"
              className="flex h-[52px] items-center gap-4 rounded-full border border-card-border py-1.5 pr-5 pl-2 max-md:hidden"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-lang text-base text-white">
                En
              </span>
              <span className="text-lg text-muted">ع</span>
            </div>
            <span aria-hidden="true" className="relative max-md:hidden">
              <BellIcon width="30" height="30" />
              <span className="absolute top-0.5 right-0.5 h-2.5 w-2.5 rounded-full bg-red-500" />
            </span>

            <span
              role="img"
              aria-label={userLabel ? `Signed in as ${userLabel}` : 'Signed in'}
              title={userLabel ?? undefined}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-male to-brand-deep text-base font-medium text-white"
            >
              {avatarLetter}
            </span>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
