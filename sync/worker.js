// Progress sync for the Northern Heights Line: a tiny Cloudflare Worker with Workers KV.
//
// The browser encrypts its progress with a key made from the learner's sync code, and
// names it by a hash of that code. This Worker only ever sees an opaque id and ciphertext:
// it can't read the progress, and can't tell whose it is.
//
//   GET  /v1/progress/<id>   -> 200 {"blob": "...", "updated": "..."} or 404
//   PUT  /v1/progress/<id>   <- {"blob": "...", "updated": "..."}  -> 204
//
// <id> is 64 hex characters (a SHA-256). Deploy: see README.md in this folder.

const ALLOWED_ORIGINS = [
  'https://pardel.github.io',
  'http://localhost:5173',
  'http://localhost:4173',
]
const MAX_BYTES = 512 * 1024
const ROUTE = /^\/v1\/progress\/([0-9a-f]{64})$/

function cors(request) {
  const origin = request.headers.get('Origin')
  const headers = { Vary: 'Origin' }
  if (origin && ALLOWED_ORIGINS.includes(origin)) {
    headers['Access-Control-Allow-Origin'] = origin
    headers['Access-Control-Allow-Methods'] = 'GET, PUT, OPTIONS'
    headers['Access-Control-Allow-Headers'] = 'Content-Type'
    headers['Access-Control-Max-Age'] = '86400'
  }
  return headers
}

function reply(request, status, body) {
  const headers = { ...cors(request), 'Cache-Control': 'no-store' }
  if (body === undefined) return new Response(null, { status, headers })
  headers['Content-Type'] = 'application/json'
  return new Response(JSON.stringify(body), { status, headers })
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin')
    if (origin && !ALLOWED_ORIGINS.includes(origin)) return reply(request, 403, { error: 'origin not allowed' })
    if (request.method === 'OPTIONS') return reply(request, 204)

    const url = new URL(request.url)
    if (url.pathname === '/' || url.pathname === '/v1') return reply(request, 200, { ok: true, service: 'northern-heights-sync' })
    const match = ROUTE.exec(url.pathname)
    if (!match) return reply(request, 400, { error: 'bad path' })
    const key = 'p:' + match[1]

    if (request.method === 'GET') {
      const stored = await env.PROGRESS.get(key)
      return stored ? reply(request, 200, JSON.parse(stored)) : reply(request, 404, { error: 'not found' })
    }

    if (request.method === 'PUT') {
      const length = Number(request.headers.get('Content-Length') || 0)
      if (length > MAX_BYTES) return reply(request, 413, { error: 'too large' })
      const text = await request.text()
      if (text.length > MAX_BYTES) return reply(request, 413, { error: 'too large' })
      let data
      try {
        data = JSON.parse(text)
      } catch {
        return reply(request, 400, { error: 'not JSON' })
      }
      if (typeof data.blob !== 'string' || typeof data.updated !== 'string') {
        return reply(request, 400, { error: 'expected {blob, updated}' })
      }
      await env.PROGRESS.put(key, JSON.stringify({ blob: data.blob, updated: data.updated }))
      return reply(request, 204)
    }

    return reply(request, 405, { error: 'method not allowed' })
  },
}
