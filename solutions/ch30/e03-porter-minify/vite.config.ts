import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  build: {
    // Computing gzip sizes is real work in a large build, and changes
    // nothing that is shipped. Minifying takes milliseconds, and makes the
    // screens' script less than half the size: it stays on.
    reportCompressedSize: false,
  },
})
