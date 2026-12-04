// A VitePress data loader. At build time (and whenever a chapter changes
// in dev) it reads every chapter and lists the checkpoints, patch reviews
// and exercises on each page, so the progress board knows the totals.
import { readFileSync } from 'node:fs'
import { defineLoader } from 'vitepress'

export interface PageItems {
  /** Ids of quizzes, reviews and exercise ticks on the page. */
  ids: string[]
}

declare const data: Record<string, PageItems>
export { data }

export default defineLoader({
  watch: ['../../part*/*.md'],
  load(files: string[]): Record<string, PageItems> {
    const pages: Record<string, PageItems> = {}
    for (const file of files) {
      const text = readFileSync(file, 'utf8')
      const page = file.replace(/\\/g, '/').replace(/^.*\/book\//, '').replace(/\.md$/, '')
      const ids = [
        ...[...text.matchAll(/<(?:Quiz|Review)\s+id="([^"]+)"/g)].map((m) => m[1]),
        ...[...text.matchAll(/<Track\s+ex="([^"]+)"/g)].map((m) => `ex-${m[1]}`),
      ]
      pages[page] = { ids }
    }
    return pages
  },
})
