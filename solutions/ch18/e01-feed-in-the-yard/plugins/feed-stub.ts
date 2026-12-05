import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Plugin } from 'vite'

/**
 * A stand-in for the station server's feed, in the dev server only.
 *
 * - GET /api/departures/<CODE> answers with fixtures/departures/<CODE>.json,
 *   as application/json, status 200.
 * - A code with no file answers 404, with { "error": "No such station: <CODE>" }.
 * - Every other request goes on to Vite as usual.
 * - The plugin is not part of the build: production has the real feed.
 */
export function feedStub(fixtures: string): Plugin {
  return {
    name: 'northern-heights:feed-stub',
    apply: 'serve',
    configureServer(server) {
      // Mounted at a path, so req.url is what comes after it: "/FPK".
      server.middlewares.use('/api/departures', (req, res, next) => {
        const code = (req.url ?? '').replace(/^\//, '').split('?')[0]
        if (!/^[A-Z]{3}$/.test(code)) return next()
        const file = join(fixtures, `${code}.json`)
        res.setHeader('Content-Type', 'application/json')
        if (!existsSync(file)) {
          res.statusCode = 404
          res.end(JSON.stringify({ error: `No such station: ${code}` }))
          return
        }
        res.end(readFileSync(file))
      })
    },
  }
}
