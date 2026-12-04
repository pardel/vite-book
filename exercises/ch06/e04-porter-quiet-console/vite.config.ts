import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    // Strip console logging from production builds, so that passenger
    // details logged while debugging are never shipped.
    terserOptions: {
      compress: {
        drop_console: true,
      },
    },
  },
})
