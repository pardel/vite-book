import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    // Write a .map file for every chunk, for the error tracker, but do not
    // point the published JavaScript at them.
    sourcemap: 'hidden',
  },
})
