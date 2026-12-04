// The server's half of the page. It runs in Node, once for each request,
// and returns the HTML that goes where <!--app-html--> is in index.html.
//
//   render('/')     → { status: 200, html: the board for Larkspur Quay }
//   render('/BBJ')  → { status: 200, html: the board for Brackenbridge Junction }
//   render('/XYZ')  → { status: 404, html: '<h1>No such station</h1>' }
//
// board.ts already knows how to draw a board, and which station a path is for.
import { boardHtml, stationFor } from './board'

export function render(url: string): { status: number; html: string } {
  const html = boardHtml(stationFor(url))
  if (html === null) return { status: 404, html: '<h1>No such station</h1>' }
  return { status: 200, html }
}
