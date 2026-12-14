import { isAxiosError } from 'axios'
import { api, LOGIN_PATH } from '../../api/client'
import type { LoginRequest, LoginResponse } from '../../types/api'

/** Returns the JWT. Throws an AxiosError on failure (401 for bad credentials). */
export async function login(email: string, password: string): Promise<string> {
  const body: LoginRequest = { email, password }
  const { data } = await api.post<LoginResponse>(LOGIN_PATH, body)
  if (!data || typeof data.token !== 'string' || data.token.length === 0) {
    throw new Error('Login response did not include a token')
  }
  return data.token
}

/** Maps a failed login to a message the user can act on. Never includes request data. */
export function describeLoginError(error: unknown): string {
  if (isAxiosError(error)) {
    if (!error.response) {
      return "Can't reach the server. Check your connection and try again."
    }
    if (error.response.status === 401) {
      return 'Invalid email or password.'
    }
    if (error.response.status === 429) {
      return 'Too many sign-in attempts. Wait a moment and try again.'
    }
  }
  return 'Sign-in failed. Please try again.'
}
