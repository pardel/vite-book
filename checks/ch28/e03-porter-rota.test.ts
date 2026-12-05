import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, test } from 'vitest'
import { clean, exercise, signal } from '../support/rail'
import { buildHandbook, copyOf } from '../support/handbook'

const dir = exercise('ch28/e03-porter-rota')

/** Start `vitepress dev` on a copy, and read the rota the page would get. */
async function withRota(fn: (rota: () => Promise<string>, folder: string) => Promise<void>) {
  const { createServer } = await import('vitepress')
  const copy = copyOf(dir)
  const server = await createServer(copy, { port: 0 })
  server.config.logger.info = () => {}
  try {
    await fn(async () => (await server.environments.client.transformRequest('/rota.data.ts'))?.code ?? '', copy)
  } finally {
    await server.close()
    clean(copy)
  }
}

/**
 * Ask again until `ok`, for up to fifteen seconds: the file watcher takes a
 * moment, and longer on a busy machine, such as CI running every check.
 */
async function eventually(read: () => Promise<string>, ok: (code: string) => boolean): Promise<string> {
  let code = ''
  for (let i = 0; i < 150; i++) {
    code = await read()
    if (ok(code)) break
    await new Promise((done) => setTimeout(done, 100))
  }
  return code
}

describe('28.3 The rota', () => {
  test('the rota page lists the weekend', async () => {
    const book = await buildHandbook(dir)
    signal(!book.error, `vitepress build failed: ${book.error?.slice(0, 400)}`)
    const html = book.page('rota.html')
    signal(html.includes('Saturday') && html.includes('Priya'), 'rota.html does not list Saturday and Sunday')
  })

  test('a change to a day shows without restarting the dev server', async () => {
    await withRota(async (rota, folder) => {
      signal((await rota()).includes('Wilf'), 'the rota data does not have Wilf on Saturday to begin with')
      writeFileSync(join(folder, 'rota/1-saturday.json'), '{ "day": "Saturday", "guard": "Edie", "booking": "Margaret", "platform": ["Tomasz", "Ada"] }\n')
      const after = await eventually(rota, (code) => code.includes('Margaret'))
      signal(after.includes('Margaret'), "the coordinator changed Saturday's booking clerk to Margaret, and the dev server still serves the old rota: VitePress only reloads a loader's data when a file it watches changes")
    })
  })

  test('a new day shows without restarting the dev server', async () => {
    await withRota(async (rota, folder) => {
      await rota()
      writeFileSync(join(folder, 'rota/3-monday.json'), '{ "day": "Monday", "guard": "Ada", "booking": "Wilf", "platform": [] }\n')
      const after = await eventually(rota, (code) => code.includes('Monday'))
      signal(after.includes('Monday'), 'the coordinator added Monday, and the dev server still serves the old rota')
    })
  })
})
