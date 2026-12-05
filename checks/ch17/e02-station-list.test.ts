import { describe, expect, test } from 'vitest'
import { buildExercise, exercise, signal, withDevServer, withHotRunner } from '../support/rail'

const dir = exercise('ch17/e02-station-list')

describe('17.2 The station list', () => {
  test("virtual:stations lists every station with a timetable, in order", async () => {
    const mod = await withHotRunner(dir, async (hot) => {
      try {
        return await hot.load<{ stations?: unknown }>('virtual:stations')
      } catch (error) {
        return { error: String((error as Error).message).split('\n')[0] }
      }
    })
    signal(!('error' in mod), `importing virtual:stations failed: ${'error' in mod ? mod.error : ''}. The plugin needs a resolveId hook and a load hook`)
    expect((mod as { stations?: unknown }).stations, 'stations').toEqual(['BBJ', 'LKQ', 'SMH'])
  })

  test('the virtual module has an id that starts with \\0', async () => {
    const id = await withDevServer(dir, async (server) => (await server.environments.client.pluginContainer.resolveId('virtual:stations'))?.id)
    signal(id !== undefined, 'nothing resolves virtual:stations: give the plugin a resolveId hook')
    signal(id!.startsWith('\0'), `virtual:stations resolves to ${JSON.stringify(id)}. Start a virtual module's id with \\0, so that other plugins know it is not a file`)
  })

  test('the site builds, with the station list in it', async () => {
    const result = await buildExercise(dir)
    signal(!result.error, `vite build failed: ${result.error}`)
    signal(/"BBJ",\s*"LKQ",\s*"SMH"|`BBJ`,\s*`LKQ`,\s*`SMH`|'BBJ',\s*'LKQ',\s*'SMH'/.test(result.js()), 'the built page does not contain the three station codes in order')
  })
})
