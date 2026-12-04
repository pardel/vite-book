import { boardHtml, stationFor } from './board'

const app = document.querySelector<HTMLElement>('#app')!

// With server rendering, the board is already on the page when this runs,
// and drawing it again would only throw away what the server did. Without
// it (plain `npx vite`), draw it here.
if (!app.querySelector('table')) {
  app.innerHTML = boardHtml(stationFor(location.pathname)) ?? '<h1>No such station</h1>'
}

// Hydration, by hand: make the server's HTML do things.
app.addEventListener('click', (event) => {
  const button = (event.target as Element).closest('.show-calls')
  if (!button) return
  const calls = button.closest('tr')!.querySelector<HTMLElement>('.calls')!
  calls.hidden = !calls.hidden
})
