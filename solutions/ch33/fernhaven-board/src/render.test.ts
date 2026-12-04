// @vitest-environment jsdom
import { describe, expect, test } from 'vitest'
import { renderBoard } from './render'

describe('renderBoard', () => {
  test('shows one row for each departure, with its status', () => {
    const table = document.createElement('table')
    const updated = document.createElement('p')
    renderBoard(table, updated, [{ time: '14:30', to: 'Larkspur Quay', platform: 1, late: 3 }], new Date(2027, 2, 14, 14, 21))
    expect(table.tBodies[0].rows).toHaveLength(1)
    expect(table.tBodies[0].rows[0].textContent).toBe("14:30Larkspur Quay1Delayed 3'")
    expect(updated.textContent).toBe('Updated at 14:21')
  })
})
