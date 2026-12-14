import { api } from './client'
import type {
  AnalyticsRangeRequest,
  DemographicsResponse,
  DwellResponse,
  EntryExitRequest,
  EntryExitResponse,
  FootfallResponse,
  OccupancyResponse,
  Site,
} from '../types/api'

async function post<T>(path: string, body: AnalyticsRangeRequest | EntryExitRequest): Promise<T> {
  const { data } = await api.post<T>(path, body)
  return data
}

export async function fetchSites(): Promise<Site[]> {
  const { data } = await api.get<Site[]>('/api/sites')
  return data
}

export function fetchDwell(body: AnalyticsRangeRequest): Promise<DwellResponse> {
  return post<DwellResponse>('/api/analytics/dwell', body)
}

export function fetchFootfall(body: AnalyticsRangeRequest): Promise<FootfallResponse> {
  return post<FootfallResponse>('/api/analytics/footfall', body)
}

export function fetchOccupancy(body: AnalyticsRangeRequest): Promise<OccupancyResponse> {
  return post<OccupancyResponse>('/api/analytics/occupancy', body)
}

export function fetchDemographics(body: AnalyticsRangeRequest): Promise<DemographicsResponse> {
  return post<DemographicsResponse>('/api/analytics/demographics', body)
}

/** Paginated visit log. The server does the paging, so only one page crosses the wire. */
export function fetchEntryExit(body: EntryExitRequest): Promise<EntryExitResponse> {
  return post<EntryExitResponse>('/api/analytics/entry-exit', body)
}
