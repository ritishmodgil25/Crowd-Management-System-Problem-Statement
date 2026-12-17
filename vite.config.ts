import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const apiBase = env.VITE_API_BASE_URL

  return {
    plugins: [react(), tailwindcss()],
    build: {
      rolldownOptions: {
        output: {
          // Keeps each chunk under Vite's 500 kB warning threshold.
          codeSplitting: {
            groups: [
              {
                name: 'react',
                test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/,
                priority: 2,
              },
              { name: 'charts', test: /node_modules[\\/]recharts[\\/]/, priority: 1 },
            ],
          },
        },
      },
    },
    server: {
      // Dev-only proxy: browser calls go to /api on localhost and are forwarded
      // to the backend, which sidesteps CORS. Production builds need the
      // hosting provider's rewrite (see vercel.json / public/_redirects).
      proxy: apiBase
        ? {
            '/api': {
              target: apiBase,
              changeOrigin: true,
              secure: true,
            },
          }
        : undefined,
    },
  }
})
