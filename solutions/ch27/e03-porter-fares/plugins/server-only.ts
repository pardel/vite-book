import type { Plugin } from 'vite'

/**
 * Modules named *.server.ts run on the server only. This plugin stops the
 * browser's code from importing one, by failing the build (and the dev
 * server's transform) with a message that says which module imported it.
 * The server's own code may still import them.
 */
export function serverOnly(): Plugin {
  return {
    name: 'northern-heights:server-only',
    // Only in environments whose code runs in a browser.
    applyToEnvironment: (environment) => environment.config.consumer === 'client',
    // Before Vite's own resolver, which would otherwise answer
    // './fares.server' itself, and never ask this plugin.
    enforce: 'pre',
    resolveId: {
      filter: { id: /\.server(\.[cm]?[jt]s)?$/ },
      handler(source, importer) {
        this.error(`${source} is server-only, and cannot be imported by browser code (${importer})`)
      },
    },
  }
}
