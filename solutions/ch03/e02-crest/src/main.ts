import './style.css'
import crest from './assets/crest.svg'

document.querySelector('#masthead')!.innerHTML = `
  <img src="${crest}" alt="The crest of the Larkspur Line Trust" width="100" height="120">
  <h1>The Larkspur Line</h1>
`
