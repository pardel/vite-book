import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { describe, expect, test } from 'vitest'
import { buildExercise, exercise, signal, withDevServer } from '../support/rail'

const dir = exercise('ch29/e01-vue-board')

/** Render the component on the server, as Vue's SSR would, with these props. */
async function draw(props: Record<string, unknown>): Promise<string> {
  return withDevServer(dir, async (server) => {
    let board
    try {
      board = (await server.ssrLoadModule('/src/DepartureBoard.vue')).default
    } catch (error) {
      signal(false, `Vite could not load DepartureBoard.vue: ${error instanceof Error ? error.message.split('\n')[0] : error}. Is the Vue plugin in vite.config.ts?`)
    }
    return renderToString(createSSRApp({ render: () => h(board, props) }))
  })
}

const rows = (html: string) => [...html.matchAll(/<tr>(.*?)<\/tr>/g)].map((m) => m[1].replace(/<!--.*?-->/g, '').replace(/<\/?td>/g, '|').replace(/\|+/g, '|'))
const { DEPARTURES } = await import('../../exercises/ch29/e01-vue-board/src/departures.ts')

describe('29.1 A Vue board', () => {
  test('the board shows the first four trains, earliest first', async () => {
    const html = await draw({ departures: DEPARTURES })
    signal(/<table class="board"/.test(html), `the board has no <table class="board">: ${html.slice(0, 120)}`)
    expect(rows(html), 'the rows of the board').toEqual(['|07:15|Brackenbridge Junction|2|', '|08:45|Saltmarsh Halt|1|', '|10:15|Gullwing Cove|2|', '|11:45|Brackenbridge Junction|2|'])
  })

  test('limit says how many', async () => {
    expect(rows(await draw({ departures: DEPARTURES, limit: 2 })), 'the rows with limit 2').toHaveLength(2)
  })

  test('with no trains, it says so', async () => {
    const html = await draw({ departures: [] })
    signal(html.includes('<p class="board-empty">No more trains today</p>') && !html.includes('<table'), `with no departures the board drew: ${html.slice(0, 160)}`)
  })

  test('the props are not changed', async () => {
    const departures = [...DEPARTURES]
    await draw({ departures })
    expect(departures.map((d) => d.time), 'the departures array after drawing').toEqual(DEPARTURES.map((d) => d.time))
  })

  test('the site builds', async () => {
    const out = await buildExercise(dir)
    signal(!out.error, `the build failed: ${out.error?.split('\n')[0]}`)
  })
})
