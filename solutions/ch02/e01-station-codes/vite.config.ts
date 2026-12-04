import { resolve } from 'node:path'
import { defineConfig } from 'vite'

// 2.1 Station codes: reference solution.
export default defineConfig({
  resolve: {
    alias: {
      // Alias to an absolute path: a relative one would be used as is.
      '@stations': resolve(import.meta.dirname, 'src/stations'),
    },
  },
})
