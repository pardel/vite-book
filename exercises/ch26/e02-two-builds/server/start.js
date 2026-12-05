// The station server: `npm run build`, then `npm start`.
import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { extname, join, normalize } from 'node:path'
import { renderProductionPage } from './prod.js'

const dist = join(import.meta.dirname, '../dist')
const TYPES = { '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' }

createServer(async (req, res) => {
  const path = new URL(req.url ?? '/', 'http://x').pathname
  if (path.startsWith('/assets/')) {
    try {
      const file = await readFile(join(dist, 'client', normalize(path)))
      res.writeHead(200, {
        'Content-Type': TYPES[extname(path)] ?? 'application/octet-stream',
        'Cache-Control': 'public, max-age=31536000, immutable',
      })
      return res.end(file)
    } catch {
      return res.writeHead(404).end()
    }
  }
  const { status, html } = await renderProductionPage(dist, req.url ?? '/')
  res.writeHead(status, { 'Content-Type': 'text/html', 'Cache-Control': 'no-cache' }).end(html)
}).listen(8080, () => console.log('Station server: http://localhost:8080/'))
