import { defineConfig } from 'vite'

// Upgraded from Vite 5 to Vite 8.
export default defineConfig({
  esbuild: {
    // Debugging output never reaches passengers' browsers.
    drop: ['console', 'debugger'],
  },
  build: {
    target: 'es2022',
  },
})
