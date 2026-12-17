# Crowd Management System

A dashboard for keeping an eye on how busy a venue is, built for a take-home assessment. After
signing in you pick a site and see its occupancy, today's footfall and average dwell time compared
with the same time yesterday, occupancy and demographics charts, and a paginated log of visits. The
selected site and range live in the URL, so a view survives a refresh and can be shared.

**Live demo:** https://crowd-management-system-demo.netlify.app/

To sign in, use the test accounts provided in the assessment email.

## Screenshots

I haven't added screenshots of the running app yet. The designs I built it from are in
[docs/design](docs/design): [login](docs/design/login.png),
[overview](docs/design/overview-top.png), [demographics](docs/design/overview-demographics.png) and
[crowd entries](docs/design/crowd-entries.png).

## Tech stack

- **React 19 + TypeScript**: components for the UI, and types to catch mismatches with the API early.
- **Vite**: fast dev server, a simple static build and a built-in proxy for `/api`.
- **Tailwind CSS 4**: quick to match the designs without maintaining a separate stylesheet.
- **TanStack Query**: caching, loading and error states, and retries for slow API calls.
- **React Router**: protected routes, plus URL state for site, range and page.
- **axios**: one place to attach the token and to handle a 401.
- **Recharts**: the area and donut charts in the designs, as React components.
- **Socket.IO client**: the backend's live channel is Socket.IO.

## Setup

```bash
npm install
cp .env.example .env          # API base URL; no secrets go here
npm run dev                   # http://localhost:5173, /api is proxied to the backend
```

## Scripts

| Command                           | What it does                                                                  |
| --------------------------------- | ----------------------------------------------------------------------------- |
| `npm run dev`                     | Dev server with `/api` proxy                                                  |
| `npm run build`                   | Type-check and production build to `dist/`                                    |
| `npm run preview`                 | Serve the production build locally                                            |
| `npm run lint`                    | ESLint                                                                        |
| `npm run format` / `format:check` | Prettier                                                                      |
| `npm run probe`                   | Logs in with the test account and saves real responses to `docs/api-samples/` |

Probe credentials come from the environment, never from files:

```bash
CMS_TEST_EMAIL=... CMS_TEST_PASSWORD=... npm run probe
```

Optional: `PROBE_WINDOW_DAYS` (default 60) and `PROBE_SITE_ID` (default: first site from `/api/sites`).

## Folder structure

```
src/
  api/         axios client and endpoint functions
  components/  layout and shared UI
  features/
    auth/      login, session handling, route guard
    dashboard/ overview page and charts
    entries/   visit log
    live/      Socket.IO connection
  hooks/       URL state and auth hooks
  lib/         time windows, formatting, pagination
  types/       API types
docs/          API notes, performance notes, sample responses, designs
scripts/       API probe
public/        favicon, Netlify redirects
```

[docs/API_NOTES.md](docs/API_NOTES.md) has the API contract, including where it differs from the
Swagger file.

## Key decisions

- **Auth is in `sessionStorage`.** A refresh keeps you signed in, but closing the tab doesn't leave a
  token behind, which I preferred to `localStorage`.
- **TanStack Query owns all server data.** The analytics calls are slow and independent, so each card
  and chart loads, fails and retries on its own, and there's no separate global store.
- **Socket.IO for live updates.** It's what the backend speaks. The app connects with the JWT and
  shows the connection status; subscribing to events is waiting on the event names (see below).

## Known limitations

- **Analytics calls are slow**, usually 4 to 30 seconds each and over a minute when the server is
  struggling. Measurements are in [docs/PERFORMANCE.md](docs/PERFORMANCE.md).
- **The test data is 30 to 120 days old.** Today's figures are usually zero, the default view is the
  last 60 days, and that view will empty out as the data ages. "Live Occupancy" is the latest hourly
  average from history.
- **Nothing updates live yet.** The API docs don't name the socket events, and simulator access
  returned 403 for the test account, so I couldn't generate events to check. "Live" on the badge only
  means connected.
- **Exit time can be null**, and so can dwell time. The entries table shows `--` for both.
- The entries table shows times without dates; hover a time to see the date.
- A slow load can restart if it crosses a 5 minute boundary.
- The footfall comparison reads "No data for yesterday" while yesterday's figure is loading or if
  that request fails.
- The language switch and notification bell are visual only.
- There are no automated tests.

## Next steps

- Get the socket event names (or an account that can start the simulator) and wire live occupancy
  and alerts into the dashboard.
- Keep the query time window fixed until the site or range changes, so a slow load can't restart.
- Cancel superseded requests when the site or range changes.
- Lazy-load the charts so the page shell doesn't wait for the chart library.
- Add tests, starting with the timezone and date-window logic.

## Security

- The token is kept in `sessionStorage`, so it ends with the tab. It is removed on sign-out, on
  expiry and on any HTTP 401.
- The app writes nothing to the console. Error messages are fixed text and never include a response
  body, token or password.
- Checked on a local production build: the token is not in the page HTML, the page URL or the
  Socket.IO URL. It is sent in the `Authorization` header and in the Socket.IO handshake.
- In development only, the Vite dev server opens its own WebSocket with a `?token=` parameter. That
  is Vite's reload token, not the sign-in token, and production builds do not have it.

## Deployment

Static SPA; not deployed yet. `vercel.json` (Vercel) and `public/_redirects` (Netlify) forward
`/api/*` to the backend and everything else to `index.html`.

- Set `VITE_API_BASE_URL` in the host's environment before building. The Socket.IO connection goes
  straight to the backend and needs it.
- Hosts limit how long a forwarded request may run. Check that limit against the slow analytics
  calls after deploying.

## Credits

Login background: "Desks and cubicles (Unsplash)", CC0, from Wikimedia Commons.
