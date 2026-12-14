import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { login } from './authApi'
import { AuthContext, type AuthState } from './AuthContext'
import {
  SESSION_EXPIRED_EVENT,
  clearStoredToken,
  decodeTokenClaims,
  getStoredToken,
  setStoredToken,
} from './session'

// setTimeout stores its delay as a 32-bit signed int; longer delays fire immediately.
const MAX_TIMER_MS = 2_147_483_647

export default function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [token, setToken] = useState<string | null>(() => getStoredToken())

  const endSession = useCallback(() => {
    clearStoredToken()
    // Drop cached data so the next user never sees the previous user's numbers.
    queryClient.clear()
    setToken(null)
  }, [queryClient])

  const signIn = useCallback(
    async (email: string, password: string) => {
      const newToken = await login(email, password)
      setStoredToken(newToken)
      queryClient.clear()
      setToken(newToken)
    },
    [queryClient],
  )

  // The API reports a 401 on any call: end the session.
  useEffect(() => {
    window.addEventListener(SESSION_EXPIRED_EVENT, endSession)
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, endSession)
  }, [endSession])

  // End the session when the token's own expiry passes, rather than waiting for a failed call.
  useEffect(() => {
    if (!token) return
    const claims = decodeTokenClaims(token)
    if (!claims || claims.exp === undefined) return
    // An already-expired token gets a zero delay: the timer fires asynchronously, never inside this effect.
    const msLeft = Math.max(0, claims.exp * 1000 - Date.now())
    const timer = window.setTimeout(endSession, Math.min(msLeft, MAX_TIMER_MS))
    return () => window.clearTimeout(timer)
  }, [token, endSession])

  const claims = token ? decodeTokenClaims(token) : null
  const userLabel = claims?.email ?? claims?.name ?? null

  const value = useMemo<AuthState>(
    () => ({
      isAuthenticated: token !== null,
      userLabel,
      signIn,
      signOut: endSession,
    }),
    [token, userLabel, signIn, endSession],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
