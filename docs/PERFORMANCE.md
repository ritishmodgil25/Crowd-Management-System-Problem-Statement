# Dashboard load performance

Measured on 15 December 2026 against the demo API (`hiring-dev.internal.kloudspot.com`).

## Summary

- The page shell paints in about 0.1 s from a local production build.
- The data does not meet the 2 to 5 second target (NFR 8.1). In three of four runs, all cards and
  charts were filled after 21 to 36 s. In the fourth it took 78 s.
- Nearly all of that time is spent waiting for the analytics API.

## Method

- Production build (`npm run build`), served by `vite preview` on localhost. `/api` goes through the
  preview proxy.
- Microsoft Edge (headless), browser cache disabled. After sign-in, the dashboard was reloaded and
  timed with the browser's Performance API. These are the figures behind the DevTools Network and
  Performance panels, collected by script rather than recorded in the panels.
- Default view: first site, last 60 days.
- Assets come from localhost, so first paint does not include real download time.

Runs A and B were taken before the chart height change, runs C and D after it. The change does not
affect network requests.

## API calls

Duration of each request, in seconds.

| Request                       | A (1366x768) | B (1920x1080) | C (1366x768) | D (1920x1080) |
| ----------------------------- | -----------: | ------------: | -----------: | ------------: |
| `GET /api/sites`              |          0.2 |           0.3 |          0.3 |           0.2 |
| Footfall, today               |         20.6 |          25.3 |         65.1 |          22.6 |
| Footfall, same time yesterday |         20.6 |          25.3 |         65.0 |          22.6 |
| Dwell, today                  |         10.1 |          14.5 |         25.8 |          11.6 |
| Dwell, same time yesterday    |         10.1 |          14.6 |         25.7 |          11.7 |
| Occupancy                     |         15.1 |          20.3 |         40.2 |          16.5 |
| Demographics                  |         15.1 |          20.3 |         43.5 |          16.5 |

## Page timings

Seconds from the start of the page load.

|                             |    A |    B |    C |    D |
| --------------------------- | ---: | ---: | ---: | ---: |
| First paint                 | 0.07 | 9.92 | 0.06 | 0.06 |
| First contentful paint      | 0.12 | 9.95 | 0.10 | 0.09 |
| All cards and charts filled | 21.0 | 35.6 | 77.9 | 23.0 |

In run B the HTML itself arrived about 10 s late. The cause was not identified.

## What works

- The six analytics requests start within a few milliseconds of each other, once `/api/sites` has
  returned the site ID and timezone.
- Each card and chart renders when its own data arrives. A slow call does not hold back the others.
- Data is not refetched when the window regains focus.

## Known problems

- **A load can restart part-way.** The query time window moves in 5 minute steps and is recalculated
  on each render. In run C a step passed during loading, and all six requests were sent again 40 s
  in. The affected cards went back to "Loading…".
- **Superseded requests are not cancelled.** Changing site or range leaves the old requests running.
  Their results cannot replace the new ones, because each result is cached under its own site and
  time window.

## Bundle size

The timings above were taken when the JavaScript was a single 873 kB bundle. It is now split into
vendor chunks, which are still all loaded up front.

| Asset                           |      Size |   Gzipped |
| ------------------------------- | --------: | --------: |
| JavaScript, app                 | 173.88 kB |  56.44 kB |
| JavaScript, React and router    | 257.75 kB |  81.87 kB |
| JavaScript, charts              | 440.03 kB | 124.29 kB |
| CSS                             |   28.2 kB |    6.4 kB |
| Login background (sign-in only) |    573 kB |         - |

The charts are not lazy-loaded, so the chart library is downloaded before anything is drawn.

## Possible improvements

1. Keep the time window fixed until the site or range changes.
2. Load the charts with `React.lazy` so the shell does not wait for the chart library.
3. Pass the query's abort signal to axios to cancel superseded requests.

None of these would make the API answer faster.
