import { defineConfig } from 'vite'
import { feed } from './plugins/feed.ts'

export default defineConfig({
  plugins: [feed('fixtures/departures')],
  environments: {
    client: { build: { outDir: 'dist/client' } },
    ssr: { build: { outDir: 'dist/server', rolldownOptions: { input: 'src/entry-server.ts' } } },
  },
  builder: {},
})
