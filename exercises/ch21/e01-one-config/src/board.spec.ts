import { expect, test } from 'vitest'
import { showJourney } from './board'

test('the journey is drawn into the page', () => {
  showJourney([{ from: 'FPK', to: 'APL', departs: '09:12', arrives: '09:31' }])
  expect(document.querySelectorAll('.legs li')).toHaveLength(1)
  expect(document.querySelector('.total')?.textContent).toBe('19 minutes')
})
