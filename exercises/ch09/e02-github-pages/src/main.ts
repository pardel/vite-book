// The same router as 9.1, but it works under any base path: it strips
// import.meta.env.BASE_URL from the URL before looking the page up.
const base = import.meta.env.BASE_URL

const pages: Record<string, string> = {
  '/': '<h1>The Northern Heights Line</h1><p>Reopening Saturday 3 April 2027.</p>',
  '/planner': '<h1>Journey planner</h1><p>Choose your stations.</p>',
  '/fares': '<h1>Fares</h1><p>Adult single from £3.20.</p>',
}

function show(pathname: string): void {
  const path = '/' + pathname.slice(base.length)
  document.querySelector('#page')!.innerHTML = pages[path] ?? '<h1>Page not found</h1>'
}

document.addEventListener('click', (event) => {
  const link = (event.target as Element).closest('a')
  if (!link || link.origin !== location.origin) return
  event.preventDefault()
  history.pushState(null, '', link.pathname)
  show(link.pathname)
})

addEventListener('popstate', () => show(location.pathname))
show(location.pathname)
