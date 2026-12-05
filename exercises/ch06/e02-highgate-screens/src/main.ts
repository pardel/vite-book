import { Board } from './board'

const board = new Board()
board.add({ time: '10:15', destination: 'Alexandra Palace' })
board.add({ time: '10:31', destination: 'Finsbury Park' })
board.add({ time: '18:48', destination: 'Alexandra Palace' })

document.querySelector('#board')!.innerHTML = board.render()
