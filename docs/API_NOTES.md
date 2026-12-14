# API Notes

Base URL: `https://hiring-dev.internal.kloudspot.com` (set as `VITE_API_BASE_URL`).
Spec: `/api-docs/`. The spec is embedded in `/api-docs/swagger-ui-init.js` (`swaggerDoc`).
`/api-docs/swagger.json` returns an HTML page, not JSON. A copy of the extracted spec
is not committed.

Captured samples: `docs/api-samples/*.json`, produced by `npm run probe`. Types: `src/types/api.ts`.

All analytics endpoints are `POST` with a JSON body. Times are **UTC epoch milliseconds**.

## Auth

- `POST /api/auth/login` with `{ "email", "password" }` returns `{ "token": "<JWT>" }`.
  Bad credentials return `401`.
- Send the token as `Authorization: Bearer <JWT>`.
- The spec marks `/api/sites` and `/api/health/secure` as requiring the bearer token.
  It does **not** mark the analytics endpoints as secured, but send the header anyway.
  I did not test whether they reject calls without it.
- Store the token in memory or `sessionStorage`. Never log it. Do not write it to `localStorage`
  without a deliberate decision in step 2.

## Endpoints

### Sites (discovery)

`GET /api/sites` (bearer required) returns an array of sites, each with `siteId`, `name`,
`city`, `country`, `timezone` and `zones[]`.

**The `siteId` must come from this call.** The spec example `SITE-AE-DXB-001` is rejected by every
occupancy and demographics with HTTP 404 `{"error":"Invalid siteId"}`. Dwell and footfall return HTTP 200 with zeros instead, which looks like empty data, not an error. Real IDs are UUIDs, e.g.
`8bd0d580-fdac-44a4-a6e4-367253099c4e` (Dubai Mall). The probe uses the first site.

### Dwell: `POST /api/analytics/dwell`

Body: `{ siteId, fromUtc, toUtc }`
Response: `{ siteId, fromUtc, toUtc, avgDwellMinutes, dwellRecords }`

- Matches the spec. Takes 15 to 17 s on a 24 h window.

### Footfall: `POST /api/analytics/footfall`

Body: `{ siteId, fromUtc, toUtc }`
Response: `{ siteId, fromUtc, toUtc, footfall }`

- `footfall` is the number of entry events, not unique visitors (as the spec says).
- Takes about 4 to 16 s.

### Occupancy timeseries: `POST /api/analytics/occupancy`

Body: `{ siteId, fromUtc, toUtc }`
Response: `{ siteId, fromUtc, toUtc, timezone, buckets: [{ utc, local, avg }] }`

- One bucket per hour. `utc` is the bucket start in epoch ms. `local` is `dd/mm/yyyy HH:mm:ss` in
  the site timezone. `avg` is the average number of people present in that hour, and it is fractional.
- A 60-day window returns 1,441 buckets.
- The spec's response section is only a placeholder, so this shape comes from the live response only.

### Demographics timeseries: `POST /api/analytics/demographics`

Body: `{ siteId, fromUtc, toUtc }`
Response: `{ siteId, fromUtc, toUtc, timezone, buckets: [{ utc, local, male, female }] }`

- **Mismatch:** the spec calls these counts, but the values are fractional averages (e.g. `63.8`).
  Label the chart as an average, or round for display.

### Entry / exit (paginated): `POST /api/analytics/entry-exit`

Body: `{ siteId, fromUtc, toUtc, pageSize, pageNumber }`. `pageSize` defaults to 50 and
`pageNumber` is 1-based.
Response:

```
{ siteId, fromUtc, toUtc, pageSize, pageNumber, totalRecords, totalPages,
  records: [{ personId, personName, gender, zoneId, zoneName, severity,
              entryUtc, entryLocal, exitUtc|null, exitLocal|null, dwellMinutes|null }] }
```

- A 60-day window has `totalRecords` 102,509 and `totalPages` 2,051 at page size 50.
- `exitUtc`, `exitLocal` and `dwellMinutes` are `null` when no exit was recorded. The UI labels
  these "No exit recorded", not "still inside". In the demo data, 47 of the 50 rows on page 1 have no
  exit, and their entries are about six weeks old, so they are almost certainly incomplete records
  rather than people still in the venue. Confirm with the backend team before treating `null` as
  "inside".
- **Mismatch:** `gender` is in every real record but missing from the spec schema. The entries page
  needs it, so use the live field.
- Pagination is server-side. Page 2 returned 50 different records, and `pageNumber` echoes the request.

## Data availability (demo server)

- A 24 h window returns zeros for dwell, footfall and entry-exit. Recent data is missing.
- Footfall totals: 0 for 7 d and 30 d, 102,806 for 60 d, 110,927 for 120 d, 110,927 for 365 d.
  The dataset covers roughly 30 to 120 days ago.
- "Today's footfall" and "live occupancy" will show zero unless the simulator is running.
  `POST /api/sim/start` begins synthetic movement of 1000 users. I did **not** call it: it changes
  shared server state. Ask the backend team before using it.
- Response times are long (4 to 17 s per analytics call). The dashboard needs loading states and
  `staleTime` in React Query, and should not fire all calls in a tight loop.

## Socket.IO (live updates)

- Socket.IO v4 on the same origin, default path `/socket.io`.
- Handshake: `GET /socket.io/?EIO=4&transport=polling` returns 200 with `sid` and
  `upgrades: ["websocket"]`. `pingInterval` is 25 s.
- **Connections require a JWT.** Without auth, `socket.io-client` fails with `Authentication error`.
  With `auth: { token }` it connects over websocket. The `extraHeaders` bearer variant was
  not tested separately.
- Event names are **not** in the spec. The spec only says the simulator "emits real-time events
  using Socket.IO". The names `alert` and `live occupancy` come from the problem statement.
  Event names and payloads are **unverified**.
- A 20-second passive listen recorded no events. This fits the simulator not running.
  Confirm the event names with the backend team, or once the simulator is on.
- **Starting the simulator is refused for the test account.** `GET /api/sim/start` (the spec
  defines it as GET, not POST) returns **403** `{"message":"You are not authorised to run simulation"}`
  with a valid test-account token. Event names therefore remain unknown. Someone with simulation
  permission needs to start it, or provide an account that has it.
- The app connects directly to the backend origin (`VITE_API_BASE_URL`), not through the proxy,
  because WebSockets are not proxied by Vite's `/api` proxy or by Vercel/Netlify rewrites.
  The token is sent in the Socket.IO `auth` handshake field, never in the URL. The header badge
  shows "Live" when connected. Verified in the browser, including reconnection after a second sign-in.
- CORS on the Socket.IO polling endpoint is `Access-Control-Allow-Origin: *`.

Suggested client (step 2):

```ts
import { io } from 'socket.io-client'
const socket = io(import.meta.env.VITE_API_BASE_URL, {
  auth: { token },
  transports: ['websocket'],
})
```

Socket.IO does not go through the Vite `/api` proxy, so in dev either point it at the API origin
(CORS is open) or proxy `/socket.io` as well.

## CORS (browser from localhost)

Tested from `Origin: http://localhost:5173`:

- `OPTIONS /api/auth/login`: **204**, `Access-Control-Allow-Origin: *`,
  `Access-Control-Allow-Methods: GET,HEAD,PUT,PATCH,POST,DELETE`,
  `Access-Control-Allow-Headers: content-type,authorization`.
- `OPTIONS /api/analytics/entry-exit`: same result.
- `POST /api/auth/login` with an Origin header: `Access-Control-Allow-Origin: *` on the response.

**Result: browser requests from localhost pass CORS.** The Vite dev proxy is optional. It stays in
`vite.config.ts` as a fallback. Production on Vercel and Netlify rewrites `/api/*` to the backend
(`vercel.json`, `public/_redirects`), so it is same-origin there too.

## Spec vs. live differences (summary)

| Topic          | Spec says                 | Live API                                               |
| -------------- | ------------------------- | ------------------------------------------------------ |
| siteId         | `SITE-AE-DXB-001` example | Must be a UUID from `/api/sites`. Example is rejected. |
| Demographics   | Counts                    | Fractional averages                                    |
| Entry record   | No `gender`               | `gender` present                                       |
| Login response | "JWT token"               | `{ "token": "..." }`                                   |
| Socket.IO      | Event names not given     | Requires JWT in `auth`; event names unknown            |
| Data           | Implied live              | No entries in the last ~30 days on the demo server     |
