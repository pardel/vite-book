import type { Plugin } from 'vite'

interface Node {
  type: string
  name?: string
  start: number
  end: number
  [key: string]: unknown
}

/** Every identifier called __EDITION__ in a module. */
function editionIdentifiers(node: unknown, found: Node[] = []): Node[] {
  if (Array.isArray(node)) {
    for (const child of node) editionIdentifiers(child, found)
  } else if (node && typeof node === 'object') {
    const n = node as Node
    if (n.type === 'Identifier' && n.name === '__EDITION__') found.push(n)
    for (const value of Object.values(n)) editionIdentifiers(value, found)
  }
  return found
}

/**
 * Replaces the identifier __EDITION__ with the edition, as a string.
 * It reads the code properly, so the word inside a string or a comment
 * is left alone.
 */
export function editionStamp(edition: string): Plugin {
  return {
    name: 'northern-heights:edition-stamp',
    transform: {
      // Only modules that mention __EDITION__ at all are worth parsing.
      filter: { id: /\.[cm]?[jt]sx?$/, code: '__EDITION__' },
      handler(code) {
        const found = editionIdentifiers(this.parse(code))
        if (found.length === 0) return
        let out = code
        for (const node of found.sort((a, b) => b.start - a.start)) {
          out = out.slice(0, node.start) + JSON.stringify(edition) + out.slice(node.end)
        }
        return { code: out, map: null }
      },
    },
  }
}
