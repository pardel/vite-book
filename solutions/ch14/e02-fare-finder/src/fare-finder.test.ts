import { beforeEach, describe, expect, test } from 'vitest'
import { screen } from '@testing-library/dom'
import userEvent from '@testing-library/user-event'
import { mountFareFinder } from './fare-finder'

async function findFare(from: string, to: string, child = false): Promise<string | null> {
  const user = userEvent.setup()
  await user.selectOptions(screen.getByLabelText('From'), from)
  await user.selectOptions(screen.getByLabelText('To'), to)
  const box = screen.getByLabelText<HTMLInputElement>('Child ticket')
  if (box.checked !== child) await user.click(box)
  await user.click(screen.getByRole('button', { name: 'Find fare' }))
  return screen.getByRole('status').textContent
}

describe('the fare finder', () => {
  beforeEach(() => {
    document.body.replaceChildren()
    mountFareFinder(document.body)
  })

  test('shows the fare between two stations', async () => {
    expect(await findFare('Larkspur Quay', 'Brackenbridge Junction')).toBe('£4.44')
  })

  test('shows the child fare when "Child ticket" is ticked', async () => {
    expect(await findFare('Larkspur Quay', 'Brackenbridge Junction', true)).toBe('£2.20')
  })

  test('asks for two different stations', async () => {
    expect(await findFare('Fernhaven', 'Fernhaven')).toBe('Choose two different stations')
  })

  test('replaces the last answer with the new one', async () => {
    await findFare('Larkspur Quay', 'Brackenbridge Junction')
    expect(await findFare('Larkspur Quay', 'Saltmarsh Halt')).toBe('£1.92')
  })
})
