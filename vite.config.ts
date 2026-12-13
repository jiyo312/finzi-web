import path from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  server: {
    // Listen on 0.0.0.0 so other devices on the network can open the app
    host: true,
    proxy: {
      // The browser calls /api on this server; Vite forwards it to the API on this
      // machine. Same origin for the browser, so no CORS setup is needed.
      '/api': 'http://localhost:8000',
    },
  },
  preview: {
    // Same for `npm run preview` (serving the production build)
    host: true,
    proxy: {
      '/api': 'http://localhost:8000',
    },
  },
})
