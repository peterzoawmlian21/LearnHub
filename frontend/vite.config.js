import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Vite configuration - proxy API requests to Express backend during development
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // Proxy /api requests to Express on port 5000 (avoids CORS in dev)
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
})
