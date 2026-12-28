/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { readFileSync, writeFileSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'

// Production allows uploads to hosted Supabase. A local preview sets CSP_UPLOAD_ORIGIN instead.
const uploadOrigin = (): Plugin => ({
  name: 'csp-upload-origin',
  writeBundle({ dir }) {
    const origin = process.env.CSP_UPLOAD_ORIGIN
    if (!origin) return
    const file = `${dir}/_headers`
    writeFileSync(file, readFileSync(file, 'utf8').replaceAll('https://*.supabase.co', origin))
  },
})

export default defineConfig({
  plugins: [react(), tailwindcss(), uploadOrigin()],
  // .env lives at the repository root, next to .env.example
  envDir: '..',
  // The API runs separately in development ("npm run dev:api").
  server: { proxy: { '/api': 'http://localhost:8787' } },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    css: false,
  },
})
