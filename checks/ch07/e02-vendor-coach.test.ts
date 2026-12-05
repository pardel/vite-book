import { describe, expect, test } from 'vitest'
import { buildExercise, exercise, signal } from '../support/rail'

const dir = exercise('ch07/e02-vendor-coach')

// A message from date-fns's format(), which survives minification.
const DATE_FNS = 'Invalid time value'

describe('7.2 The vendor coach', () => {
  test('date-fns is in a chunk called vendor', async () => {
    const out = await buildExercise(dir)
    expect(out.error).toBeUndefined()
    const [vendor] = out.names(/^assets\/vendor-[\w-]+\.js$/)
    signal(vendor, 'the build has no assets/vendor-[hash].js')
    signal(out.file(vendor).includes(DATE_FNS), 'the vendor chunk does not contain date-fns')
  })

  test('the timetable code is not in the vendor chunk, and date-fns is not in the app chunk', async () => {
    const out = await buildExercise(dir)
    const [vendor] = out.names(/^assets\/vendor-[\w-]+\.js$/)
    signal(!out.file(vendor ?? '').includes('Saltmarsh Halt'), 'the timetable is in the vendor chunk, so it will change every week')
    const others = out.names(/\.js$/).filter((name) => name !== vendor)
    const mixed = others.filter((name) => out.file(name).includes(DATE_FNS))
    expect(mixed, 'chunks other than vendor that contain date-fns').toEqual([])
  })

  test('changing the timetable leaves the vendor chunk with the same name', async () => {
    const before = await buildExercise(dir)
    const after = await buildExercise(dir, {
      config: { plugins: [{ name: 'edit-timetable', transform: (code, id) => (id.endsWith('timetable.ts') ? code.replace('Saltmarsh Halt', 'Gullwing Cove') : undefined) }] },
    })
    const vendor = (out: typeof before) => out.names(/^assets\/vendor-[\w-]+\.js$/)[0]
    signal(vendor(before), 'there is no vendor chunk')
    expect(vendor(after), 'the vendor chunk after the timetable changed').toBe(vendor(before))
  })
})
