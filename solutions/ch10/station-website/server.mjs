// The station's web server: serves the built site from dist/.
//
//   npx vite build && node server.mjs      then open http://localhost:8080
//
// It is deliberately small, so that you can see every decision a host
// makes. Real hosts make the same ones in their own configuration.
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.pdf': 'application/pdf',
  '.json': 'application/json',
}

/** The Cache-Control header for a request path. */
export function cacheControlFor(path) {
  // Vite puts a hash of the contents in every file name under /assets/,
  // so those files never change: keep them for a year.
  if (path.startsWith('/assets/')) return 'public, max-age=31536000, immutable'
  // Everything else keeps its name from one version to the next: the
  // page, the app's routes, and the files from public/. Check every time.
  return 'no-cache'
}

/** A server for the files in `dist`. */
export function createStationServer(dist) {
  const root = resolve(dist)
  return createServer(async (req, res) => {
    let path = decodeURIComponent(new URL(req.url ?? '/', 'http://station').pathname)
    if (path.endsWith('/')) path += 'index.html'
    const file = join(root, path)
    if (!file.startsWith(root + sep)) return res.writeHead(403).end()

    try {
      const body = await readFile(file)
      res.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream', 'Cache-Control': cacheControlFor(path) })
      res.end(body)
    } catch {
      // A path with no extension is a page of the app, not a file: serve
      // the app, and let its router show the right page.
      if (extname(path) === '') {
        const app = await readFile(join(root, 'index.html'))
        res.writeHead(200, { 'Content-Type': types['.html'], 'Cache-Control': cacheControlFor(path) })
        return res.end(app)
      }
      // A missing file is a 404. Serving HTML in place of a missing script
      // would only turn a clear error into a confusing one.
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-cache' })
      res.end('Not found')
    }
  })
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dist = join(fileURLToPath(new URL('.', import.meta.url)), 'dist')
  createStationServer(dist).listen(8080, () => console.log('Serving dist/ at http://localhost:8080'))
}
