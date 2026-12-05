import './journey.css'
import routeMap from './assets/route-map.svg'
import { stations } from './stations'

const map = `<img class="map" src="${routeMap}" alt="Route map of the Northern Heights Line">`

const options = stations.map((s) => `<option value="${s.code}">${s.name}</option>`).join('')

document.querySelector('#journey')!.innerHTML = `
  <h1>Plan your journey</h1>
  ${map}
  <label>From <select name="from">${options}</select></label>
  <label>To <select name="to">${options}</select></label>
`
