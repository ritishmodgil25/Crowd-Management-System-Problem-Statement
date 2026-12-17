# Crowd Management System

Single-page dashboard for the Crowd Management take-home, built with React, TypeScript and Vite.

## What it does

- **Sign in** with a JWT session. All other pages require it.
- **Overview:** live occupancy, today's footfall and average dwell time (each compared with the same
  time yesterday), an occupancy chart and a demographics breakdown.
- **Crowd Entries:** server-side paginated table of visits.
- **Site and range selectors**, kept in the URL so a view survives a refresh and can be shared.
- A Socket.IO connection with a status badge.

## Known limitations

- **Loading is slow.** The demo API takes 10 seconds or more per analytics call, so the dashboard
  misses the 2 to 5 second target. See [docs/PERFORMANCE.md](docs/PERFORMANCE.md).
- **No live updates.** The socket connects, but no card or chart updates from it. The API
  documentation does not name the events, no events arrived while listening, and the test account
  is not allowed to start the simulator (HTTP 403). "Live" on the badge means connected.
- **Today's figures are usually zero**, because the demo server has no current data. The history
  shown ends around the end of October 2026, so the default 60 day view will be empty from about the
  end of December 2026 unless new data is added.
- **Live Occupancy** is the latest hourly average from history, not a live count.
- **A slow load can restart** if it crosses a 5 minute boundary.
- **Footfall comparison** can briefly read "No data for yesterday" while yesterday's figure loads,
  and keeps reading that if the request fails.
- The entries table shows times without dates; hover a time to see the date.
- The language switch and notification bell are visual only.
- There are no automated tests in the repository.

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

## Project layout

| Path             | Contents                                   |
| ---------------- | ------------------------------------------ |
| `src/api`        | axios client and endpoint functions        |
| `src/features`   | auth, dashboard, entries, live connection  |
| `src/components` | layout and shared UI                       |
| `src/hooks`      | URL state and auth hooks                   |
| `src/lib`        | time windows, formatting, pagination       |
| `docs`           | API notes, sample responses, design images |

The API contract, including where it differs from the Swagger file, is in
[docs/API_NOTES.md](docs/API_NOTES.md).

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
