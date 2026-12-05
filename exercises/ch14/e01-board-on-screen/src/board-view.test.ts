import { beforeEach, describe, expect, test } from 'vitest'
import { screen, within } from '@testing-library/dom'
import { drawBoard } from './board-view'

const APL = 'Alexandra Palace'

describe('drawBoard', () => {
  beforeEach(() => {
    document.body.replaceChildren()
  })

  test('draws one row for each departure', () => {
    drawBoard(document.body, 'Finsbury Park', [
      { time: '07:15', destination: APL, status: 'On time' },
      { time: '08:45', destination: APL, status: '7 min late' },
    ])
    const table = screen.getByRole('table')
    // A header row, and two departures.
    expect(within(table).getAllByRole('row')).toHaveLength(3)
  })

  test.todo('captions the table with the station')
  test.todo('says when there are no more departures')
  test.todo('shows text from the feed as text, not HTML')
})
