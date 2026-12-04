import { showStagingBanner } from './banner'

document.querySelector('#api')!.textContent = import.meta.env.VITE_TICKETS_API

if (import.meta.env.MODE === 'staging') {
  showStagingBanner(document.querySelector('#banner')!)
}
