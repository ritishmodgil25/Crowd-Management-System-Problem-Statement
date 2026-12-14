import axios from 'axios'
import { SESSION_EXPIRED_EVENT, clearStoredToken, getStoredToken } from '../features/auth/session'

/**
 * Shared HTTP client.
 *
 * baseURL is empty on purpose: requests go to the same origin as the app, so
 * the Vite dev proxy (dev) and the Vercel/Netlify rewrites (production) forward
 * them to the backend. Browsers therefore never make cross-origin API calls.
 *
 * Analytics calls take 5 to 30 seconds on the demo server, and more when several
 * run at once, so the timeout is generous.
 */
export const api = axios.create({
  baseURL: '',
  timeout: 180_000,
  headers: { Accept: 'application/json' },
})

export const LOGIN_PATH = '/api/auth/login'

api.interceptors.request.use((config) => {
  const token = getStoredToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (
      axios.isAxiosError(error) &&
      error.response?.status === 401 &&
      error.config?.url !== LOGIN_PATH
    ) {
      // The session is no longer valid. AuthProvider listens for this event and
      // sends the user to the login page.
      clearStoredToken()
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT))
    }
    return Promise.reject(error)
  },
)
