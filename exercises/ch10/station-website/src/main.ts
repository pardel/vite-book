// The station website: a small router over four pages. The planner is
// loaded only when someone opens it.
import './departure-board'
import './style.css'
import { showHome } from './home'
import { showNotices } from './notices'
import { showTickets } from './tickets'

type Page = (el: Element) => void | Promise<void>

const pages: Record<string, Page> = {
  '/': showHome,
  '/planner': async (el) => (await import('./planner')).openPlanner(el),
  '/notices': showNotices,
  '/tickets': showTickets,
}

const main = document.querySelector('#page')!

function show(path: string): void {
  const page = pages[path]
  if (page) void page(main)
  else main.innerHTML = '<h1>Page not found</h1>'
}

document.addEventListener('click', (event) => {
  const link = (event.target as Element).closest('a')
  if (!link || link.origin !== location.origin || !(link.pathname in pages)) return
  event.preventDefault()
  history.pushState(null, '', link.pathname)
  show(link.pathname)
})

addEventListener('popstate', () => show(location.pathname))

// A page that was open during a deployment asks for chunks that have gone.
// Reloading fetches the new index.html, which knows the new names.
addEventListener('vite:preloadError', () => location.reload())

show(location.pathname)
