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
  }
}
