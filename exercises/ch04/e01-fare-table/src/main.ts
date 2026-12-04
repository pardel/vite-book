import { fares } from './fares'
import { renderFares } from './render'

const table = document.querySelector('#fares')!
renderFares(table, fares)

// TODO: when src/fares.ts is saved, show the new fares without reloading
// the page, so the clerk keeps what they have typed into the form.
