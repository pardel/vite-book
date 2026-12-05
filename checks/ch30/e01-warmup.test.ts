import { join } from 'node:path'
import { createServer } from 'vite'
import { describe, test } from 'vitest'
import { exercise, signal } from '../support/rail'

const dir = exercise('ch30/e01-warmup')

/** Start the dev server, wait for it to settle, and see what it has transformed. */
async function transformedAtStart(): Promise<Set<string>> {
  const server = await createServer({ root: dir, configFile: join(dir, 'vite.config.ts'), logLevel: 'silent', server: { port: 0 } })
  try {
    await server.listen()
    let last = -1
    for (let i = 0; i < 20; i++) {
      await new Promise((resolve) => setTimeout(resolve, 250))
      const count = [...server.environments.client.moduleGraph.idToModuleMap.values()].filter((m) => m.transformResult).length
      if (count === last && i > 3) break
      last = count
    }
    const done = new Set<string>()
    for (const [id, mod] of server.environments.client.moduleGraph.idToModuleMap) {
      if (mod.transformResult) done.add(id.slice(dir.length + 1))
    }
    return done
  } finally {
    await server.close()
  }
}

describe('30.1 Warm-up', () => {
  test("the planner is ready before anyone asks for it, and the archive is not", async () => {
    const done = await transformedAtStart()
    for (const file of ['src/planner/index.ts', 'src/planner/route.ts', 'src/planner/stations.ts']) {
      signal(done.has(file), `${file} was not transformed when the dev server started: the first visitor to plan a journey waits for it`)
    }
    const archive = [...done].filter((file) => file.startsWith('src/archive/'))
    signal(archive.length === 0, `the dev server transformed ${archive.length} archive modules as it started: warm only what most visitors will ask for`)
  })
})
