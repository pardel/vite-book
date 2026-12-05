import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  build: {
    // Builds were slow, so these are off. Minifying is the slowest step of
    // any build, and the station screens are on the railway's own network.
    minify: false,
    reportCompressedSize: false,
  },
})
