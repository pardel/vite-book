import { describe, expect, test } from 'vitest'
import { buildExercise, exercise, signal, source, withoutComments } from '../support/rail'

const dir = exercise('ch05/e03-porter-process-env')

describe("5.3 PORTER's patch: process.env", () => {
  test('the secret key is not in the bundle', async () => {
    const out = await buildExercise(dir)
    expect(out.error).toBeUndefined()
    const js = out.js()
    signal(!js.includes('lk_live_'), 'the ticketing secret key is in the JavaScript every visitor downloads')
    signal(!js.includes('TICKETS_SECRET_KEY'), 'the bundle still mentions TICKETS_SECRET_KEY')
  })

  test("the build machine's own environment is not in the bundle", async () => {
    const js = (await buildExercise(dir)).js()
    const leaked = ['PATH', 'HOME', 'USER', 'NODE_ENV'].filter((name) => new RegExp(`\\b${name}\\s*:`).test(js))
    expect(leaked, 'environment variables from the machine that ran the build are in the bundle').toEqual([])
  })

  test('the page still gets the ticketing address', async () => {
    const js = (await buildExercise(dir)).js()
    signal(js.includes('https://tickets.northern-heights.example/api'), 'the bundle should contain the public ticketing address')
  })

  test('browser code reads its settings from import.meta.env', () => {
    const code = withoutComments(source(dir, 'src/main.ts'))
    signal(!code.includes('process.env'), 'main.ts still reads process.env, which does not exist in a browser')
    signal(code.includes('import.meta.env.VITE_'), 'read the address from an import.meta.env.VITE_ variable')
  })
})
