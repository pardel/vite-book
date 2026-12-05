import { departures } from 'virtual:feed'
import { liveHtml } from './live'

// On the server, the board is drawn from the feed directly.
export async function render(): Promise<string> {
  return liveHtml(await departures('FPK'))
}
