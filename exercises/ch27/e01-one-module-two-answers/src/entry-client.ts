import { departures } from 'virtual:feed'
import { liveHtml } from './live'

// In the browser, the board is refreshed every thirty seconds.
const app = document.querySelector<HTMLElement>('#app')!
setInterval(async () => {
  app.innerHTML = liveHtml(await departures('LKQ'))
}, 30_000)
