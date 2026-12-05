import { describe, expect, test } from 'vitest'
import { buildExercise, exercise, signal, source } from '../support/rail'

const dir = exercise('ch09/e02-github-pages')
const workflow = () => source(dir, '.github/workflows/pages.yml').replace(/^\s*#.*$/gm, '')

describe('9.2 GitHub Pages', () => {
  test('the built page loads its script from /northern-heights/', async () => {
    const out = await buildExercise(dir)
    expect(out.error).toBeUndefined()
    const src = out.file('index.html').match(/<script type="module"[^>]*src="([^"]+)"/)?.[1] ?? ''
    expect(src, 'the script URL in dist/index.html').toMatch(/^\/northern-heights\/assets\//)
  })

  test('the workflow uploads the built site', () => {
    const upload = workflow().split('upload-pages-artifact')[1] ?? ''
    signal(upload, 'the workflow no longer uses actions/upload-pages-artifact')
    signal(/path:\s*\.?\/?dist\/?\s*$/m.test(upload.split('\n- ')[0]), 'upload-pages-artifact should upload the dist folder')
  })

  test('the workflow makes the app the 404 page, before uploading', () => {
    const text = workflow()
    const copy = text.search(/(cp|cp -f)\s+\.?\/?dist\/index\.html\s+\.?\/?dist\/404\.html/)
    signal(copy >= 0, 'no step copies dist/index.html to dist/404.html')
    signal(copy < text.indexOf('upload-pages-artifact'), 'the 404 page must be made before the upload step')
    signal(text.indexOf('vite build') < copy, 'the 404 page must be made after the build')
  })
})
