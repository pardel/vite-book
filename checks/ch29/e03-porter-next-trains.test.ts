import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'
import { buildExercise, clean, exercise, signal, withDevServer, type BuildResult } from '../support/rail'

const dir = exercise('ch29/e03-porter-next-trains')
const widget = join(dir, 'packages/next-trains')
let built: BuildResult

beforeAll(async () => {
  built = await buildExercise(widget, { write: true })
}, 60_000)
afterAll(() => clean(join(widget, 'dist')))

describe('29.3 Next trains', () => {
  test('the widget does not carry its own React', () => {
    signal(!built.error, `the widget's build failed: ${built.error}`)
    const js = built.file('index.js')
    signal(
      !/react\.production|ReactSharedInternals|__CLIENT_INTERNALS/.test(js),
      `packages/next-trains/dist/index.js is ${(js.length / 1024).toFixed(1)} kB, with a copy of React inside it: a site that uses the widget then has two Reacts`,
    )
    signal(/from\s*["']react["']/.test(js), 'the widget should import useState from "react", the site\'s own copy')
  })

  test('the widget says which React it needs, and leaves installing it to the site', () => {
    const pkg = JSON.parse(readFileSync(join(widget, 'package.json'), 'utf8'))
    signal(pkg.peerDependencies?.react, 'packages/next-trains/package.json has no peerDependencies.react')
    signal(!pkg.dependencies?.react, 'react is still in the widget\'s dependencies, so a package manager may install a second copy for it')
  })

  test('the station screen renders, widget and all', async () => {
    await withDevServer(dir, async (server) => {
      const { App } = await server.ssrLoadModule('/src/App.tsx')
      const error = console.error
      console.error = () => {}
      let html = ''
      try {
        html = renderToString(createElement(App))
      } catch (e) {
        signal(false, `the station screen could not render: ${e instanceof Error ? e.message : e} (React says "Invalid hook call": there is more than one copy of React)`)
      } finally {
        console.error = error
      }
      expect(html).toContain('<li>08:45</li>')
    })
  })
})
