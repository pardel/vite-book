import { beforeEach } from 'vitest'

// Every test starts with the same empty page.
beforeEach(() => {
  document.body.innerHTML = '<main id="app"></main>'
})
