import { defineConfig } from 'vite'
import { editionStamp } from './plugins/edition-stamp.ts'

export default defineConfig({
  plugins: [editionStamp('2027.1')],
})
