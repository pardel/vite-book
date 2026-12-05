import { drawMap, type Line } from './map/draw'

document.querySelector('#next')!.textContent = 'Next train: 09:12 to Bramble Junction'

document.querySelector('#show-map')!.addEventListener('click', async () => {
  const canvas = document.querySelector<HTMLCanvasElement>('#map')!
  canvas.hidden = false
  // 140 kB of surveyed track, for the few visitors who want the map.
  const { default: line } = await import('./map/line.geo.json')
  drawMap(canvas, line as Line)
})
