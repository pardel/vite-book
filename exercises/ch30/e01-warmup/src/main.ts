const app = document.querySelector<HTMLElement>('#app')!

// Nine visitors in ten press this button within a few seconds.
document.querySelector('#plan')!.addEventListener('click', async () => {
  const { openPlanner } = await import('./planner/index')
  openPlanner(app)
})

// Almost nobody presses this one: it is for railway historians.
document.querySelector('#archive')!.addEventListener('click', async () => {
  const years = import.meta.glob<{ summary: string }>('./archive/*.ts')
  const loaded = await Promise.all(Object.values(years).map((load) => load()))
  app.innerHTML = loaded.map((year) => `<p>${year.summary}</p>`).join('')
})
