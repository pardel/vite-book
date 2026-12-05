import { defineConfig } from 'vite'

// Brought up to Vite 8: the same three settings, in the words Vite 8 uses.
export default defineConfig({
  resolve: {
    // Vite's default list, without 'browser'.
    mainFields: ['module', 'jsnext:main', 'jsnext'],
  },
  optimizeDeps: {
    // An old dependency of the widget expects Node's `global`.
    rolldownOptions: {
      transform: { define: { global: 'globalThis' } },
    },
  },
  build: {
    // Partner sites' browsers all support modulepreload.
    modulePreload: { polyfill: false },
  },
})
