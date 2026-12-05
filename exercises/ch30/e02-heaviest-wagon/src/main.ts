import { drawMap, type Line } from './map/draw'
import line from './map/line.geo.json'

document.querySelector('#next')!.textContent = 'Next train: 09:12 to Cranley Gardens'

document.querySelector('#show-map')!.addEventListener('click', () => {
  const canvas = document.querySelector<HTMLCanvasElement>('#map')!
  canvas.hidden = false
  drawMap(canvas, line as Line)
})
