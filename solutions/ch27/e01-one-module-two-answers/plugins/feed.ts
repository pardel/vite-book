import { resolve } from 'node:path'
import type { Plugin } from 'vite'

/**
 * `import { departures } from 'virtual:feed'` works in both places the
 * board is drawn, with different code in each:
 *
 * - On the server, `departures(code)` reads the signalling feed directly.
 *   Here, the feed is a folder of <CODE>.json files: read and parse
 *   `<folder>/<CODE>.json` with readFile from 'node:fs/promises'.
 *
 * - In the browser, there is no file system and no feed key, so
 *   `departures(code)` asks the station server:
 *   fetch(`/api/departures/${code}`), and rejects if the answer is not ok.
 *
 * The browser's version must not mention node:fs at all.
 */
export function feed(folder: string): Plugin {
  let fixtures = ''
  return {
    name: 'northern-heights:feed',
    configResolved(config) {
      fixtures = resolve(config.root, folder)
    },
    resolveId: {
      filter: { id: /^virtual:feed$/ },
      handler: () => '\0virtual:feed',
    },
    load: {
      filter: { id: /^\0virtual:feed$/ },
      handler() {
        // Called once for each environment that imports the module.
        if (this.environment.config.consumer === 'server') {
          return `
            import { readFile } from 'node:fs/promises'
            const folder = ${JSON.stringify(fixtures)}
            export async function departures(code) {
              return JSON.parse(await readFile(folder + '/' + code + '.json', 'utf8'))
            }`
        }
        return `
          export async function departures(code) {
            const response = await fetch('/api/departures/' + code)
            if (!response.ok) throw new Error('No departures for ' + code + ': ' + response.status)
            return response.json()
          }`
      },
    },
  }
}
