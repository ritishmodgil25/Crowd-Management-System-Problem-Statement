import { createContext } from 'react'

export interface AuthState {
  isAuthenticated: boolean
  /** Email or name from the token claims, if the server put one there. */
  userLabel: string | null
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => void
}

export const AuthContext = createContext<AuthState | undefined>(undefined)
