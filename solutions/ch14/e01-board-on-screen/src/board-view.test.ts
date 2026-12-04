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

  test('captions the table with the station', () => {
    drawBoard(document.body, 'Gullwing Cove', [{ time: '07:46', destination: BBJ, status: 'On time' }])
    expect(screen.getByRole('table', { name: 'Departures from Gullwing Cove' })).toBeTruthy()
    const headings = screen.getAllByRole('columnheader').map((th) => th.textContent)
    expect(headings).toEqual(['Time', 'Destination', 'Status'])
  })

  test('says when there are no more departures', () => {
    drawBoard(document.body, 'Larkspur Quay', [])
    expect(screen.getByText('No more departures today')).toBeTruthy()
    expect(screen.queryByRole('table')).toBeNull()
  })

  test('shows text from the feed as text, not HTML', () => {
    drawBoard(document.body, 'Larkspur Quay', [{ time: '07:15', destination: BBJ, status: '<b>Delayed</b>' }])
    expect(screen.getByText('<b>Delayed</b>')).toBeTruthy()
  })
})
