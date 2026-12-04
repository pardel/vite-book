import { fares } from './fares'
import { renderFares } from './render'

const table = document.querySelector('#fares')!
renderFares(table, fares)

if (import.meta.hot) {
  import.meta.hot.accept('./fares', (updated) => {
    if (updated) renderFares(table, updated.fares)
  })
}
