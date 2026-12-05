import { join } from 'node:path'
import { defineConfig } from 'vite'
import { feedStub } from './plugins/feed-stub.ts'

export default defineConfig({
  plugins: [feedStub(join(import.meta.dirname, 'fixtures/departures'))],
})
