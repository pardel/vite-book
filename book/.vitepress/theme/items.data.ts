// A VitePress data loader. At build time (and whenever a chapter changes
// in dev) it reads every chapter and lists the checkpoints, patch reviews
// and exercises on each page, so the progress board knows the totals.
import { readFileSync } from 'node:fs'
import { defineLoader } from 'vitepress'

export type ItemKind = 'checkpoint' | 'review' | 'exercise'

export interface PageItems {
  /** Ids of quizzes, reviews and exercise ticks on the page. */
  ids: string[]
  /** What each id is. */
  kinds: Record<string, ItemKind>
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
      const kinds: Record<string, ItemKind> = {}
      for (const m of text.matchAll(/<(Quiz|Review)\s+id="([^"]+)"/g)) kinds[m[2]] = m[1] === 'Quiz' ? 'checkpoint' : 'review'
      for (const m of text.matchAll(/<Track\s+ex="([^"]+)"/g)) kinds[`ex-${m[1]}`] = 'exercise'
      pages[page] = { ids: Object.keys(kinds), kinds }
    }
    return pages
  },
})
