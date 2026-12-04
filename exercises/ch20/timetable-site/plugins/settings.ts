import { loadEnv, type Plugin } from 'vite'

const ID = 'virtual:larkspur-settings'

/**
 * The railway's settings from .env, for the pages:
 *
 *   import settings from 'virtual:larkspur-settings'
 *   settings.LARKSPUR_EDITION   // '2027.1'
 *
 * Our variables are named LARKSPUR_, not VITE_, so import.meta.env does
 * not have them. loadEnv reads them with the right file for each mode.
 */
export function settings(): Plugin {
  let env: Record<string, string> = {}
  return {
    name: 'larkspur:settings',
    configResolved(config) {
      env = loadEnv(config.mode, config.root, '')
    },
    resolveId: {
      filter: { id: /^virtual:larkspur-settings$/ },
      handler: () => '\0' + ID,
    },
    load: {
      filter: { id: /^\0virtual:larkspur-settings$/ },
      handler: () => `export default ${JSON.stringify(env)}`,
    },
  }
}
