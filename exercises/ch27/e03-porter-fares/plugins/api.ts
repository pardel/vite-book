import type { Plugin } from 'vite'

/**
 * The station server's /api/fares, in the dev server. It loads
 * src/fares.server.ts in the ssr environment, which runs in Node, and
 * answers with the fare table as JSON.
 */
export function faresApi(): Plugin {
  return {
    name: 'northern-heights:fares-api',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/api/fares', async (_req, res) => {
        const fares = await server.environments.ssr.runner.import('/src/fares.server.ts')
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify(fares.fareTable()))
      })
    },
  }
}
