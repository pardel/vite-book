import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    rolldownOptions: {
      output: {
        // Vite 8 minifies with Oxc, through Rolldown. Its compress options
        // are here; terserOptions only apply with minify: 'terser'.
        minify: {
          compress: {
            dropConsole: true,
          },
        },
      },
    },
  },
})
