import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          // Everything from node_modules goes in one chunk, which keeps its
          // name (and its place in visitors' caches) until a dependency changes.
          groups: [{ name: 'vendor', test: /node_modules/ }],
        },
      },
    },
  },
})
