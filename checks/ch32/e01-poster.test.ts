import { describe, test } from 'vitest'
import { buildSite, lineCopy } from '../support/line'
import { clean, exercise, signal } from '../support/rail'

const dir = exercise('ch32/northern-heights')

describe('32.1 The poster', () => {
  test('the built site shows the poster', () => {
    const copy = lineCopy(dir)
    try {
      const site = buildSite(copy)
      const js = [site.entry, ...site.chunks.values()].join('\n')
      signal(!js.includes('/src/'), 'the built script points at /src/, a folder that is not in dist/: the poster is a broken image on the public site')
      const file = site.assets.find((f) => /^opening-day.*\.svg$/.test(f))
      signal(
        js.includes('data:image/svg+xml') || (file !== undefined && js.includes(file)),
        'the poster is not in the build: neither copied into dist/assets nor inlined in the script',
      )
    } finally {
      clean(copy)
    }
  })
})
