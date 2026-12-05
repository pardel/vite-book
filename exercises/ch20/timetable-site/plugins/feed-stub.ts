import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Plugin } from 'vite'

/**
 * A stand-in for the signalling feed, in the dev server only, so that
 * nobody tests against the live railway. In production, the station
 * server answers /api.
 *
 *   GET /api/departures/FPK  →  fixtures/departures/FPK.json
 *   GET /api/departures/SGR  →  404, as the real feed answers for a
 *                               station it has nothing for
 */
export function feedStub(fixtures: string): Plugin {
  return {
    name: 'northern-heights:feed-stub',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/api/departures', (req, res, next) => {
        const code = (req.url ?? '').slice(1).split('?')[0]
        const file = join(server.config.root, fixtures, `${code}.json`)
        if (!existsSync(file)) return next()
        res.setHeader('Content-Type', 'application/json')
        res.end(readFileSync(file))
      })
    },
  }
}
