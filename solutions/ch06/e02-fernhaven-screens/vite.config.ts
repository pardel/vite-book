import { defineConfig } from 'vite'

// The departure screens at Fernhaven are kiosks running Chrome 87,
// and the supplier cannot update them until next year.
export default defineConfig({
  build: {
    target: 'chrome87',
  },
})
