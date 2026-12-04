import { Board } from './board'

const board = new Board()
board.add({ time: '10:15', destination: 'Brackenbridge Junction' })
board.add({ time: '10:31', destination: 'Larkspur Quay' })
board.add({ time: '18:48', destination: 'Brackenbridge Junction' })

document.querySelector('#board')!.innerHTML = board.render()
