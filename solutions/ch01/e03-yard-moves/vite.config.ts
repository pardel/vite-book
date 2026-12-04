import { resolve } from 'node:path'
import { defineConfig } from 'vite'

// 1.3 The yard moves: reference solution.
export default defineConfig({
  // A relative `root` is resolved from the directory Vite runs in, so
  // anchor it to this file instead.
  root: resolve(import.meta.dirname, 'site'),
  build: {
    // `outDir` is resolved from the root.
    outDir: resolve(import.meta.dirname, 'dist'),
    // Vite only empties an output folder inside the root unless told to.
    emptyOutDir: true,
  },
})
