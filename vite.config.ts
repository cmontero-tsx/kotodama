import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { cloudflare } from '@cloudflare/vite-plugin'

export default defineConfig({
  // cloudflare() runs worker/index.ts (and a local D1) inside the dev server
  plugins: [react(), tailwindcss(), cloudflare()],
  // Listen on all interfaces so a phone on the LAN/tailnet can open the dev server
  server: { host: true, port: 5173, allowedHosts: true },
})
