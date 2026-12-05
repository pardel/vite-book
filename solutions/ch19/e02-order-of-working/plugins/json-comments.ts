import type { Plugin } from 'vite'

/**
 * The timetable office writes notes in its JSON files, with // and /* *\/
 * comments. JSON does not allow comments, so this plugin removes them
 * before the file is read as JSON.
 */
export function jsonComments(): Plugin {
  return {
    name: 'northern-heights:json-comments',
    // Before Vite's own JSON plugin, which cannot read comments.
    enforce: 'pre',
    transform: {
      filter: { id: /\.json$/ },
      handler(code) {
        // Strings in these files never contain // or /*, so this is safe here.
        return code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')
      },
    },
  }
}
