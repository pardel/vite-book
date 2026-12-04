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
 *
 * Everything this module exports is published to every visitor, so it
 * exports the settings below by name, and nothing else.
 */
const PUBLIC = ['LARKSPUR_EDITION', 'LARKSPUR_HELPLINE']

export function settings(): Plugin {
  let env: Record<string, string> = {}
  return {
    name: 'larkspur:settings',
    configResolved(config) {
      const all = loadEnv(config.mode, config.root, 'LARKSPUR_')
      env = Object.fromEntries(PUBLIC.map((name) => [name, all[name] ?? '']))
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
