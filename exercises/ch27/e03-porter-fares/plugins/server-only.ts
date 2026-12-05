import type { Plugin } from 'vite'

/**
 * Modules named *.server.ts run on the server only. This plugin is meant
 * to stop the browser's code from importing one, by failing the build
 * (and the dev server's transform) with a message that says which module
 * imported it. The server's own code may still import them.
 *
 * It does not do that yet.
 */
export function serverOnly(): Plugin {
  return {
    name: 'northern-heights:server-only',
  }
}
