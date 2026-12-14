/**
 * Backend origin for the Socket.IO connection.
 *
 * Sockets can't go through the Vite proxy or Vercel/Netlify rewrites (WebSockets
 * aren't proxied there), so the browser connects straight to the backend.
 * The backend allows any origin, so this is not a CORS problem.
 */
export const API_ORIGIN: string = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '')
