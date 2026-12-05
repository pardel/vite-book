import { defineConfig } from 'vite'
import { faresApi } from './plugins/api.ts'
import { serverOnly } from './plugins/server-only.ts'

export default defineConfig({
  plugins: [faresApi(), serverOnly()],
})
