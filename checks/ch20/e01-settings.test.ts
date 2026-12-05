import { describe, expect, test } from 'vitest'
import { buildExercise, exercise, signal } from '../support/rail'

const dir = exercise('ch20/timetable-site')

// A variable that is in the build's environment, as variables on a CI
// runner are, and in no .env file.
const PLANTED = 'DEPLOY_KEY'
const PLANTED_VALUE = 'dk_live_d0e5a7c2913f'

async function buildWithPlant() {
  process.env[PLANTED] = PLANTED_VALUE
  try {
    return await buildExercise(dir)
  } finally {
    delete process.env[PLANTED]
  }
}

describe('20.1 Settings', () => {
  test('the feed token is not in the bundle', async () => {
    const out = await buildWithPlant()
    expect(out.error).toBeUndefined()
    signal(!out.js().includes('fd_live_'), 'the private feed token from .env is in the JavaScript every visitor downloads')
  })

  test('nothing from the build machine is in the bundle', async () => {
    const out = await buildWithPlant()
    signal(
      !out.js().includes(PLANTED_VALUE),
      `${PLANTED}, a variable set on the build machine and in no .env file, is in the bundle: loadEnv with the prefix '' reads every variable in the environment`,
    )
  })

  test('the pages still get the edition and the helpline', async () => {
    const js = (await buildWithPlant()).js()
    signal(js.includes('2027.1'), 'the timetable edition (NORTHERN_HEIGHTS_EDITION) is no longer in the bundle')
    signal(js.includes('01632 960 123'), 'the helpline number (NORTHERN_HEIGHTS_HELPLINE) is no longer in the bundle')
  })
})
