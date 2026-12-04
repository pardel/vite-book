import { defineConfig } from 'vite-plus'
import { previewBanner } from './plugins/preview-banner'

export default defineConfig({
  plugins: [previewBanner()],
  define: {
    // The day the line opens, for the countdown on the home page.
    __OPENING_DAY__: '2027-03-14',
  },
  build: {
    // CI never reads the gzip sizes, and they change nothing that is shipped.
    reportCompressedSize: false,
  },
})
