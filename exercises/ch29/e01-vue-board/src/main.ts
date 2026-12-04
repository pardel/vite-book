import { createApp } from 'vue'
import DepartureBoard from './DepartureBoard.vue'
import { DEPARTURES } from './departures'

createApp(DepartureBoard, { departures: DEPARTURES }).mount('#app')
