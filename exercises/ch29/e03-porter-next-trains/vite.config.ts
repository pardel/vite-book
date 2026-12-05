import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  resolve: {
    // The widget is published from packages/next-trains. Here, use the
    // build in that folder: run `npm run build:widget` first.
    alias: {
      '@northern-heights/next-trains': fileURLToPath(new URL('./packages/next-trains/dist/index.js', import.meta.url)),
    },
  },
})
