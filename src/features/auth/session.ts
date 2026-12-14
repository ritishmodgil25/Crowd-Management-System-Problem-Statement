/**
 * Token storage for the signed-in session.
 *
 * The JWT lives in sessionStorage: it survives a page refresh but not a closed
 * tab, and it is not shared across tabs. It is never logged or rendered.
 * Expiry is checked from the token's own `exp` claim, so an expired token is
 * discarded before it is ever sent.
 */

const TOKEN_KEY = 'cms.auth.token'

/** Dispatched on window when the API rejects the session (HTTP 401). */
export const SESSION_EXPIRED_EVENT = 'cms:session-expired'

export interface TokenClaims {
  exp?: number
  sub?: string
  email?: string
  name?: string
}

/** Reads the payload of a JWT without verifying it. The server verifies it. */
export function decodeTokenClaims(token: string): TokenClaims | null {
  const payload = token.split('.')[1]
  if (!payload) return null
  try {
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=')
    const binary = atob(padded)
    const json = decodeURIComponent(
      Array.from(binary, (c) => '%' + c.charCodeAt(0).toString(16).padStart(2, '0')).join(''),
    )
    const parsed: unknown = JSON.parse(json)
    return typeof parsed === 'object' && parsed !== null ? (parsed as TokenClaims) : null
  } catch {
    return null
  }
}

export function isTokenExpired(claims: TokenClaims, nowMs = Date.now()): boolean {
  return typeof claims.exp === 'number' && claims.exp * 1000 <= nowMs
}

export function getStoredToken(): string | null {
  const token = sessionStorage.getItem(TOKEN_KEY)
  if (!token) return null
  const claims = decodeTokenClaims(token)
  if (!claims || isTokenExpired(claims)) {
    clearStoredToken()
    return null
  }
  return token
}

export function setStoredToken(token: string): void {
  sessionStorage.setItem(TOKEN_KEY, token)
}

export function clearStoredToken(): void {
  sessionStorage.removeItem(TOKEN_KEY)
}
