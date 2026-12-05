import { defineConfig } from 'vite'
import { edition } from './plugins/edition.ts'

export default defineConfig({
  plugins: [edition('2027.1')],
})
