import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Builds the widget as a library: one ES module, dist/index.js, that any
// of the railway's React sites can import.
export default defineConfig({
  plugins: [react()],
  build: {
    lib: {
      entry: 'src/index.tsx',
      formats: ['es'],
      fileName: 'index',
    },
    rolldownOptions: {
      // React belongs to the site that uses the widget. Bundling it here
      // would give that site two Reacts, and hooks only work with one.
      external: [/^react($|\/)/],
    },
  },
})
