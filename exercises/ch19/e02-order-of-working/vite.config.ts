import { defineConfig } from 'vite'
import { jsonComments } from './plugins/json-comments.ts'

export default defineConfig({
  plugins: [jsonComments()],
})
