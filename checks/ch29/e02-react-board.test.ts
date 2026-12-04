import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { describe, expect, test } from 'vitest'
import { buildExercise, exercise, signal, withDevServer } from '../support/rail'

const dir = exercise('ch29/e02-react-board')

async function draw(props: Record<string, unknown>): Promise<string> {
  return withDevServer(dir, async (server) => {
    const { DepartureBoard } = await server.ssrLoadModule('/src/DepartureBoard.tsx')
    return renderToString(createElement(DepartureBoard, props))
  })
}

const rows = (html: string) => [...html.matchAll(/<tr>(.*?)<\/tr>/g)].map((m) => m[1].replace(/<!--.*?-->/g, '').replace(/<\/?td>/g, '|').replace(/\|+/g, '|'))
const { DEPARTURES } = await import('../../exercises/ch29/e02-react-board/src/departures.ts')

describe('29.2 A React board', () => {
  test('the board shows the first four trains, earliest first', async () => {
    const html = await draw({ departures: DEPARTURES })
    signal(/<table class="board"/.test(html), `the board has no <table class="board">: ${html.slice(0, 120)}`)
    expect(rows(html), 'the rows of the board').toEqual(['|07:15|Brackenbridge Junction|2|', '|08:45|Saltmarsh Halt|1|', '|10:15|Gullwing Cove|2|', '|11:45|Brackenbridge Junction|2|'])
    expect(rows(await draw({ departures: DEPARTURES, limit: 2 })), 'the rows with limit 2').toHaveLength(2)
  })

  test('with no trains, it says so', async () => {
    const html = await draw({ departures: [] })
    signal(html.includes('<p class="board-empty">No more trains today</p>') && !html.includes('<table'), `with no departures the board drew: ${html.slice(0, 160)}`)
  })

  test('the dev server gives the board Fast Refresh', async () => {
    await withDevServer(dir, async (server) => {
      const code = (await server.environments.client.transformRequest('/src/DepartureBoard.tsx'))?.code ?? ''
      signal(/\$RefreshReg\$|RefreshRuntime/.test(code), 'the dev server sends DepartureBoard.tsx without Fast Refresh: add the React plugin to vite.config.ts')
    })
  })

  test('the site builds', async () => {
    const out = await buildExercise(dir)
    signal(!out.error, `the build failed: ${out.error?.split('\n')[0]}`)
  })
})
