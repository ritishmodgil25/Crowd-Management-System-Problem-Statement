/**
 * Types for the Kloudspot-style Crowd Management API.
 *
 * Derived from the live responses in docs/api-samples/ (captured by
 * scripts/probe-api.mjs) and cross-checked against the Swagger spec. Where the
 * two disagree, the field is marked with a comment. See docs/API_NOTES.md.
 *
 * All times are UTC epoch milliseconds unless the field name ends in `Local`.
 */

// ---------- Auth ----------

export interface LoginRequest {
  email: string
  password: string
}

/** Only `token` observed. Spec says "JWT token" without a schema. */
export interface LoginResponse {
  token: string
}

// ---------- Sites ----------

export type SecurityLevel = 'high' | 'medium' | 'low' | (string & {})

export interface Zone {
  zoneId: string
  name: string
  securityLevel: SecurityLevel
}

export interface Site {
  siteId: string // UUID. NOT the "SITE-AE-DXB-001" example in the spec (occupancy/demographics 404, dwell/footfall return zeros).
  name: string
  city: string
  country: string
  timezone: string // IANA name, e.g. "Asia/Dubai"
  zones: Zone[]
}

// ---------- Shared analytics request ----------

/** Body shared by dwell, footfall, occupancy, demographics. */
export interface AnalyticsRangeRequest {
  siteId: string
  fromUtc: number // epoch ms
  toUtc: number // epoch ms
}

export interface EntryExitRequest extends AnalyticsRangeRequest {
  pageSize?: number // default 50
  pageNumber?: number // 1-based, default 1
}

// ---------- Dwell ----------

export interface DwellResponse {
  siteId: string
  fromUtc: number
  toUtc: number
  avgDwellMinutes: number // rounded to 2 decimals
  dwellRecords: number
}

// ---------- Footfall ----------

export interface FootfallResponse {
  siteId: string
  fromUtc: number
  toUtc: number
  /** Count of entry events. NOT unique visitors. */
  footfall: number
}

// ---------- Occupancy timeseries ----------

export interface OccupancyBucket {
  utc: number // bucket start, epoch ms
  local: string // "dd/mm/yyyy HH:mm:ss" in site timezone
  avg: number // average people present in that hour (fractional)
}

export interface OccupancyResponse {
  siteId: string
  fromUtc: number
  toUtc: number
  timezone: string
  buckets: OccupancyBucket[]
}

// ---------- Demographics timeseries ----------

export interface DemographicsBucket {
  utc: number
  local: string
  /** Observed as fractional averages (e.g. 63.8), not integer counts as the spec implies. */
  male: number
  female: number
}

export interface DemographicsResponse {
  siteId: string
  fromUtc: number
  toUtc: number
  timezone: string
  buckets: DemographicsBucket[]
}

// ---------- Entry / exit (paginated) ----------

export type Gender = 'male' | 'female' | (string & {})

export interface EntryExitRecord {
  personId: string
  personName: string
  /** Present in real responses, missing from the Swagger schema. */
  gender: Gender
  zoneId: string
  zoneName: string
  severity: SecurityLevel
  entryUtc: number
  entryLocal: string
  /** null while the visitor is still inside the venue. */
  exitUtc: number | null
  exitLocal: string | null
  dwellMinutes: number | null
}

export interface EntryExitResponse {
  siteId: string
  fromUtc: number
  toUtc: number
  pageSize: number
  pageNumber: number
  totalRecords: number
  totalPages: number
  records: EntryExitRecord[]
}

// ---------- Errors ----------

export interface ApiErrorBody {
  error: string
}
