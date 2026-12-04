import { renderBoard } from './board'
import { renderNotices } from './notices'

renderBoard(document.querySelector('#board')!, [
  { time: '10:15', destination: 'Brackenbridge Junction', platform: 1 },
  { time: '10:40', destination: 'Saltmarsh Halt', platform: 2 },
  { time: '11:05', destination: 'Brackenbridge Junction', platform: 1 },
])

renderNotices(document.querySelector('#notices')!, [
  { date: '2027-04-03', text: 'Reopening day: every train is free.' },
  { date: '2027-04-10', text: 'The tea room at Saltmarsh Halt opens.' },
])
