import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import type { ViteDevServer } from 'vite'

export interface YardResponse {
  status: number
  type: string
  body: string
}

/**
 * Put a dev server's middleware on a real port, and make requests to it,
 * as a browser would. A request that gets no answer in `timeout`
 * milliseconds resolves with status 0.
 */
export async function onPort<T>(
  server: ViteDevServer,
  fn: (get: (path: string, timeout?: number) => Promise<YardResponse>) => Promise<T>,
): Promise<T> {
  const http: Server = createServer(server.middlewares)
  await new Promise<void>((done) => http.listen(0, '127.0.0.1', done))
  const { port } = http.address() as AddressInfo
  try {
    return await fn(async (path, timeout = 3000) => {
      try {
        const response = await fetch(`http://127.0.0.1:${port}${path}`, { signal: AbortSignal.timeout(timeout) })
        return { status: response.status, type: response.headers.get('content-type') ?? '', body: await response.text() }
      } catch {
        return { status: 0, type: '', body: '' }
      }
    })
  } finally {
    http.closeAllConnections()
    await new Promise((done) => http.close(done))
  }
}
