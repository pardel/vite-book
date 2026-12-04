import { showStagingBanner } from './banner'

document.querySelector('#api')!.textContent = import.meta.env.VITE_TICKETS_API

// TODO: on the staging site, and only there, show the staging banner.
