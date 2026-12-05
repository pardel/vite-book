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
 *
 * Everything this module exports is published to every visitor, so it
 * exports the settings below by name, and nothing else.
 */
const PUBLIC = ['NORTHERN_HEIGHTS_EDITION', 'NORTHERN_HEIGHTS_HELPLINE']

export function settings(): Plugin {
  let env: Record<string, string> = {}
  return {
    name: 'northern-heights:settings',
    configResolved(config) {
      const all = loadEnv(config.mode, config.root, 'NORTHERN_HEIGHTS_')
      env = Object.fromEntries(PUBLIC.map((name) => [name, all[name] ?? '']))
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
