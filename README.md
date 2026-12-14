# Crowd Management System

React + TypeScript SPA (Vite) for the Crowd Management take-home. See `docs/API_NOTES.md` for the API contract.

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
| `npm run lint`                    | ESLint                                                                        |
| `npm run format` / `format:check` | Prettier                                                                      |
| `npm run probe`                   | Logs in with the test account and saves real responses to `docs/api-samples/` |

Probe credentials come from the environment, never from files:

```bash
CMS_TEST_EMAIL=... CMS_TEST_PASSWORD=... npm run probe
```

Optional: `PROBE_WINDOW_DAYS` (default 60) and `PROBE_SITE_ID` (default: first site from `/api/sites`).

## Deployment

Static SPA. `vercel.json` (Vercel) and `public/_redirects` (Netlify) rewrite `/api/*` to the backend and everything else to `index.html`.
