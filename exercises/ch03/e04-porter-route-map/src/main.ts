import './journey.css'
import { stations } from './stations'

// The route map is referenced by absolute path so that it resolves
// correctly from every page on the site, however deeply nested.
const map = `<img class="map" src="/src/assets/route-map.svg" alt="Route map of the Northern Heights Line">`

const options = stations.map((s) => `<option value="${s.code}">${s.name}</option>`).join('')

document.querySelector('#journey')!.innerHTML = `
  <h1>Plan your journey</h1>
  ${map}
  <label>From <select name="from">${options}</select></label>
  <label>To <select name="to">${options}</select></label>
`
