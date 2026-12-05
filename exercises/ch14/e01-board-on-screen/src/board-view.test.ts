import { beforeEach, describe, expect, test } from 'vitest'
import { screen, within } from '@testing-library/dom'
import { drawBoard } from './board-view'

const BBJ = 'Brackenbridge Junction'

describe('drawBoard', () => {
  beforeEach(() => {
    document.body.replaceChildren()
  })

  test('draws one row for each departure', () => {
    drawBoard(document.body, 'Larkspur Quay', [
      { time: '07:15', destination: BBJ, status: 'On time' },
      { time: '08:45', destination: BBJ, status: '7 min late' },
    ])
    const table = screen.getByRole('table')
    // A header row, and two departures.
    expect(within(table).getAllByRole('row')).toHaveLength(3)
  })

  test.todo('captions the table with the station')
  test.todo('says when there are no more departures')
  test.todo('shows text from the feed as text, not HTML')
})
