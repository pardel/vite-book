import { describe, test } from 'vitest'
import { buildExercise, exercise, signal } from '../support/rail'
import { app, withPages } from '../support/station'

const dir = exercise('ch26/e03-porter-window')

describe('26.3 The narrow board', () => {
  test('the server can render the board', async () => {
    await withPages(dir, async (page) => {
      let result
      try {
        result = await page('/')
      } catch (error) {
        signal(false, `the server could not render the page: ${error instanceof Error ? error.message : error}`)
      }
      signal(app(result!.html).includes('Departures from Larkspur Quay'), 'the server-rendered page has no board')
    })
  })

  test('the server sends every column', async () => {
    await withPages(dir, async (page) => {
      const html = app((await page('/')).html)
      signal(html.includes('Platform') && />\s*2\s*</.test(html), 'the page the server sends has no platform column. The server cannot know how wide the screen is, so it should send everything')
    })
  })

  test('phones still leave out the platform column', async () => {
    const css = (await buildExercise(dir)).css().replace(/\s+/g, '')
    signal(
      /@media\((max-width:600px|width<=600px)\)\{[^}]*\{display:none/.test(css),
      'the built CSS has no rule that hides the platform column below 600px: a media query does in the browser what the module could not do on the server',
    )
  })
})
