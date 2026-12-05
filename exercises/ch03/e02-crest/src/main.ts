import './style.css'

// TODO: the crest is in src/assets/crest.svg. Show it in the masthead.
const crest = ''

document.querySelector('#masthead')!.innerHTML = `
  <img src="${crest}" alt="The crest of the Northern Heights Line Trust" width="100" height="120">
  <h1>The Northern Heights Line</h1>
`
