import { defineConfig } from 'vite'

// Written for Vite 4, in 2023, and not changed since.
export default defineConfig({
  resolve: {
    // Use each package's "module" or "main" build, never its "browser" one.
    browserField: false,
  },
  optimizeDeps: {
    // An old dependency of the widget expects Node's `global`.
    esbuildOptions: {
      define: { global: 'globalThis' },
    },
  },
  build: {
    // Partner sites' browsers all support modulepreload.
    polyfillModulePreload: false,
  },
})
