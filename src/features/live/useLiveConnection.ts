import { useEffect, useState } from 'react'
import { io, type Socket } from 'socket.io-client'
import { API_ORIGIN } from '../../lib/env'
import { getStoredToken } from '../auth/session'

export type LiveStatus = 'idle' | 'connecting' | 'connected' | 'disconnected' | 'error'

/**
 * Socket.IO connection for signed-in pages.
 * Connects only while there is a valid session, authenticates with the JWT in the handshake,
 * and disconnects on sign-out. Event subscriptions go through `socket`.
 */
export function useLiveConnection(isAuthenticated: boolean) {
  const [socket, setSocket] = useState<Socket | null>(null)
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

    // Expose the socket once connected. Subscribers only need it from then on.
    const onConnect = () => {
      setStatus('connected')
      setSocket(s)
    }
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
      setSocket(null)
      setStatus('connecting') // next session starts from "connecting", not the old state
    }
  }, [isAuthenticated])

  // Signed out means no connection, whatever the last status was.
  return { socket: isAuthenticated ? socket : null, status: isAuthenticated ? status : 'idle' }
}
