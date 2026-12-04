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
  },
})
