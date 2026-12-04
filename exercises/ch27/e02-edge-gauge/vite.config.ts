import { defineConfig } from 'vite'

export default defineConfig({
  environments: {
    client: {
      build: { outDir: 'dist/client' },
    },
    ssr: {
      define: { __RUNTIME__: JSON.stringify('station') },
      build: { outDir: 'dist/server', rolldownOptions: { input: 'src/entry-server.ts' } },
    },
    // A third environment: the edge function, built from src/entry-edge.ts
    // into dist/edge, as one file with every dependency inside it.
  },
  builder: {},
})
