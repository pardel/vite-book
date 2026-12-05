import { describe, test } from 'vitest'
import { buildSite, lineCopy } from '../support/line'
import { clean, exercise, signal } from '../support/rail'

const dir = exercise('ch32/northern-heights')

describe('32.2 The countdown', () => {
  test('the countdown counts to 14 March 2027', () => {
    const copy = lineCopy(dir)
    try {
      const js = buildSite(copy).entry
      signal(/new Date\(2010\)/.test(js) === false, 'the built script says new Date(2010): the define value was pasted in as code, 2027 - 3 - 14, so the countdown says the line has been open since 1970')
      signal(/["'`]2027-03-14["'`]/.test(js), 'the built script does not contain the opening date as a string')
    } finally {
      clean(copy)
    }
  })
})
