import { useEffect, useState } from 'react'
import { io } from 'socket.io-client'
import { API_ORIGIN } from '../../lib/env'
import { getStoredToken } from '../auth/session'

export type LiveStatus = 'idle' | 'connecting' | 'connected' | 'disconnected' | 'error'

/**
 * Socket.IO connection for signed-in pages.
 * Connects only while there is a valid session, authenticates with the JWT in the handshake,
 * and disconnects on sign-out.
 *
 * TODO: subscribe to live events once their names are confirmed. The API spec does not list
 * them, and the test account gets a 403 when starting the simulator. See docs/API_NOTES.md.
 */
export function useLiveConnection(isAuthenticated: boolean) {
  const [status, setStatus] = useState<LiveStatus>('connecting')

  useEffect(() => {
    const token = isAuthenticated ? getStoredToken() : null
    if (!token) return

    const s = io(API_ORIGIN || undefined, {
      path: '/socket.io',
      transports: ['websocket'],
      auth: { token },
      reconnectionAttempts: 10,
    })

    const onConnect = () => setStatus('connected')
    const onDisconnect = () => setStatus('disconnected')
    const onError = (err: Error) => {
      // Deliberately not logging the error payload: the handshake carries the token.
      setStatus(err.message.toLowerCase().includes('auth') ? 'error' : 'disconnected')
    }

    s.on('connect', onConnect)
    s.on('disconnect', onDisconnect)
    s.on('connect_error', onError)
    return () => {
      s.off('connect', onConnect)
      s.off('disconnect', onDisconnect)
      s.off('connect_error', onError)
      s.disconnect()
      setStatus('connecting') // next session starts from "connecting", not the old state
    }
  }, [isAuthenticated])

  // Signed out means no connection, whatever the last status was.
  return { status: isAuthenticated ? status : 'idle' }
}
