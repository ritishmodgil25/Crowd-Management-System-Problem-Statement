#!/usr/bin/env node
/**
 * API probe: logs in with a test account, calls each analytics endpoint with the
 * returned JWT, and saves every request body and response to docs/api-samples/.
 *
 * Credentials are read ONLY from environment variables and are never printed
 * or written to disk. Tokens and passwords are redacted from saved samples.
 *
 *   CMS_TEST_EMAIL=... CMS_TEST_PASSWORD=... node scripts/probe-api.mjs
 *
 * Optional:
 *   VITE_API_BASE_URL  (default: https://hiring-dev.internal.kloudspot.com)
 *   PROBE_WINDOW_DAYS  (default: 60)  look-back window for analytics calls. The
 *                      demo dataset has no entries in the last ~30 days, so 24h
 *                      returns zeros. Use PROBE_SITE_ID to pick a specific site.
 */
import { mkdir, writeFile, readFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const OUT_DIR = path.join(ROOT, 'docs', 'api-samples')

// Load .env (no dependency on dotenv) so VITE_API_BASE_URL is picked up.
async function loadDotEnv() {
  const file = path.join(ROOT, '.env')
  if (!existsSync(file)) return
  const text = await readFile(file, 'utf8')
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '')
  }
}

await loadDotEnv()

const BASE = (process.env.VITE_API_BASE_URL || 'https://hiring-dev.internal.kloudspot.com').replace(
  /\/+$/,
  '',
)
const EMAIL = process.env.CMS_TEST_EMAIL
const PASSWORD = process.env.CMS_TEST_PASSWORD
const WINDOW_MS = Number(process.env.PROBE_WINDOW_DAYS || 60) * 24 * 3600 * 1000
// Analytics calls take 5-20s on the demo server; allow generous time per request.
const REQUEST_TIMEOUT_MS = 180_000

if (!EMAIL || !PASSWORD) {
  console.error('Set CMS_TEST_EMAIL and CMS_TEST_PASSWORD in the environment. Nothing was sent.')
  process.exit(1)
}

// Remove secrets from any object before it is written to disk.
const SECRET_KEYS = new Set(['email', 'password', 'token', 'accessToken', 'jwt', 'refreshToken'])
function redact(value) {
  if (Array.isArray(value)) return value.map(redact)
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, SECRET_KEYS.has(k) ? '[REDACTED]' : redact(v)]),
    )
  }
  if (typeof value === 'string' && /^eyJ[\w-]+\.[\w-]+\.[\w-]+$/.test(value))
    return '[REDACTED_JWT]'
  return value
}

async function post(endpoint, body, token) {
  const headers = { 'Content-Type': 'application/json', Accept: 'application/json' }
  if (token) headers.Authorization = `Bearer ${token}`
  const res = await fetch(`${BASE}${endpoint}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  })
  const text = await res.text()
  let json
  try {
    json = JSON.parse(text)
  } catch {
    json = text
  }
  return { status: res.status, json }
}

async function get(endpoint, token) {
  const res = await fetch(`${BASE}${endpoint}`, {
    headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  })
  const text = await res.text()
  let json
  try {
    json = JSON.parse(text)
  } catch {
    json = text
  }
  return { status: res.status, json }
}

async function save(name, { request, method = 'POST', endpoint, response }) {
  const file = path.join(OUT_DIR, `${name}.json`)
  const doc = {
    endpoint: `${method} ${endpoint}`,
    capturedAt: new Date().toISOString(),
    request: redact(request ?? null),
    responseStatus: response.status,
    response: redact(response.json),
  }
  await writeFile(file, JSON.stringify(doc, null, 2) + '\n')
  console.log(`  saved ${path.relative(ROOT, file)} (HTTP ${response.status})`)
}

function summarize(json) {
  if (Array.isArray(json)) return `array(${json.length})`
  if (json && typeof json === 'object') return `keys: ${Object.keys(json).join(', ')}`
  return typeof json
}

await mkdir(OUT_DIR, { recursive: true })

// 1. Login
console.log('POST /api/auth/login')
const loginBody = { email: EMAIL, password: PASSWORD }
const login = await post('/api/auth/login', loginBody)
await save('auth-login', {
  request: loginBody,
  endpoint: '/api/auth/login',
  response: login,
})
if (login.status !== 200) {
  console.error(`Login failed with HTTP ${login.status}. Stopping.`)
  process.exit(1)
}
// Token field name is not documented in the spec, so accept common shapes.
const token =
  login.json?.token ?? login.json?.accessToken ?? login.json?.jwt ?? login.json?.data?.token
if (!token) {
  console.error(`Login succeeded but no token found. Response keys: ${summarize(login.json)}`)
  process.exit(1)
}
console.log(`  token received (not printed). Response ${summarize(login.json)}`)

// 2. Sites, to discover a real siteId. Auth is required here per the spec.
console.log('GET /api/sites')
const sites = await get('/api/sites', token)
await save('sites', { method: 'GET', endpoint: '/api/sites', response: sites })
const siteList = Array.isArray(sites.json)
  ? sites.json
  : (sites.json?.sites ?? sites.json?.data ?? [])
const siteId =
  process.env.PROBE_SITE_ID ||
  siteList[0]?.siteId ||
  siteList[0]?.id ||
  siteList[0]?._id ||
  'SITE-AE-DXB-001'
console.log(`  using siteId=${siteId} (${siteList.length} site(s) returned)`)

// 3. Analytics. The window ends at now (UTC epoch millis) and goes back PROBE_WINDOW_HOURS.
const toUtc = Date.now()
const fromUtc = toUtc - WINDOW_MS
const range = { siteId, fromUtc, toUtc }

const analytics = [
  ['analytics-dwell', '/api/analytics/dwell', range],
  ['analytics-footfall', '/api/analytics/footfall', range],
  ['analytics-occupancy', '/api/analytics/occupancy', range],
  ['analytics-demographics', '/api/analytics/demographics', range],
  ['analytics-entry-exit', '/api/analytics/entry-exit', { ...range, pageSize: 50, pageNumber: 1 }],
  // Second page, to confirm pagination behaviour.
  [
    'analytics-entry-exit-page2',
    '/api/analytics/entry-exit',
    { ...range, pageSize: 50, pageNumber: 2 },
  ],
]

for (const [name, endpoint, body] of analytics) {
  console.log(`POST ${endpoint}`)
  const response = await post(endpoint, body, token)
  await save(name, { request: body, endpoint, response })
  if (response.json && typeof response.json === 'object') {
    console.log(`  ${summarize(response.json)}`)
  }
}

console.log('\nDone. Samples are in docs/api-samples/. Review them before committing.')
