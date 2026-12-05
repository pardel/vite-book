import { beforeEach, describe, expect, test } from 'vitest'
import { screen } from '@testing-library/dom'
import userEvent from '@testing-library/user-event'
import { mountFareFinder } from './fare-finder'

describe('the fare finder', () => {
  beforeEach(() => {
    document.body.replaceChildren()
    mountFareFinder(document.body)
  })

  test('shows the fare between two stations', async () => {
    const user = userEvent.setup()
    await user.selectOptions(screen.getByLabelText('From'), 'Larkspur Quay')
    await user.selectOptions(screen.getByLabelText('To'), 'Brackenbridge Junction')
    await user.click(screen.getByRole('button', { name: 'Find fare' }))
    expect(screen.getByRole('status').textContent).toBe('£4.44')
  })

  test.todo('shows the child fare when "Child ticket" is ticked')
  test.todo('asks for two different stations')
  test.todo('replaces the last answer with the new one')
})
