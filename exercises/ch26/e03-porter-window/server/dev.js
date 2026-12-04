// The dev server, with server rendering: `npm run dev`.
import { createServer as createHttpServer } from 'node:http'
import { createServer } from 'vite'
import { renderPage } from './page.js'

const vite = await createServer({
  server: { middlewareMode: true },
  // Vite serves modules and files; pages are ours.
  appType: 'custom',
})

createHttpServer((req, res) => {
  // Vite's middleware first: modules, CSS, /@vite/client. Anything it does
  // not serve comes back to us as a page.
  vite.middlewares(req, res, async () => {
    try {
      const { status, html } = await renderPage(vite, req.url ?? '/')
      res.writeHead(status, { 'Content-Type': 'text/html' }).end(html)
    } catch (error) {
      // Point the stack trace at the TypeScript, not at Vite's transformed code.
      vite.ssrFixStacktrace(error)
      console.error(error)
      res.writeHead(500, { 'Content-Type': 'text/plain' }).end(String(error.stack))
    }
  })
}).listen(5173, () => console.log('Departure board: http://localhost:5173/'))
