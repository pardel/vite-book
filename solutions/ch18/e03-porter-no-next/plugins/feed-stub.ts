import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Plugin } from 'vite'

/** A stand-in for the station server's feed, in the dev server only. */
export function feedStub(fixtures: string): Plugin {
  return {
    name: 'northern-heights:feed-stub',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url?.startsWith('/api/departures/')) return next()
        const code = req.url.slice('/api/departures/'.length).split('?')[0]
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
