import { loadEnv, type Plugin } from 'vite'

const ID = 'virtual:northern-heights-settings'

/**
 * The railway's settings from .env, for the pages:
 *
 *   import settings from 'virtual:northern-heights-settings'
 *   settings.NORTHERN_HEIGHTS_EDITION   // '2027.1'
 *
 * Our variables are named NORTHERN_HEIGHTS_, not VITE_, so import.meta.env does
 * not have them. loadEnv reads them with the right file for each mode.
 */
export function settings(): Plugin {
  let env: Record<string, string> = {}
  return {
    name: 'northern-heights:settings',
    configResolved(config) {
      env = loadEnv(config.mode, config.root, '')
    },
    resolveId: {
      filter: { id: /^virtual:northern-heights-settings$/ },
      handler: () => '\0' + ID,
    },
    load: {
      filter: { id: /^\0virtual:northern-heights-settings$/ },
      handler: () => `export default ${JSON.stringify(env)}`,
    },
  }
}
