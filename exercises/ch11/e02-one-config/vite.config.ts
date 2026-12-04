import { defineConfig } from 'vite'

export default defineConfig({
  resolve: {
    alias: { '@line': `${import.meta.dirname}/src/line` },
  },
  define: {
    __EDITION__: JSON.stringify('Spring 2027'),
  },
})
