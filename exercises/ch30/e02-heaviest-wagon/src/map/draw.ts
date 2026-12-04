export interface Line {
  name: string
  points: [number, number][]
}

/** Draws the line's surveyed track onto a canvas. */
export function drawMap(canvas: HTMLCanvasElement, line: Line): void {
  const ctx = canvas.getContext('2d')!
  const xs = line.points.map((p) => p[0])
  const ys = line.points.map((p) => p[1])
  const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  ctx.beginPath()
  line.points.forEach(([x, y], i) => {
    const px = ((x - minX) / (maxX - minX)) * canvas.width
    const py = canvas.height - ((y - minY) / (maxY - minY)) * canvas.height
    if (i === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  })
  ctx.stroke()
}
