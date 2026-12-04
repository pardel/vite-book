import { createRoot } from 'react-dom/client'
import { DepartureBoard } from './DepartureBoard'
import { DEPARTURES } from './departures'

createRoot(document.querySelector('#app')!).render(<DepartureBoard departures={DEPARTURES} />)
