import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    // Maps for the fault log, which decodes error reports from the
    // platform screens. They are kept on the fault log's server.
    sourcemap: 'hidden',
    rolldownOptions: {
      output: {
        // Libraries change less often than the site: give them a chunk of
        // their own, so that a timetable edit does not change its name.
        codeSplitting: {
          groups: [{ name: 'vendor', test: /node_modules/ }],
        },
      },
    },
  },
})
