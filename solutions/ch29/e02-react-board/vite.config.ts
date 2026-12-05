import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Vite can already compile JSX. The React plugin adds what React needs on
// top: the automatic JSX runtime, and Fast Refresh in the dev server.
export default defineConfig({
  plugins: [react()],
})
