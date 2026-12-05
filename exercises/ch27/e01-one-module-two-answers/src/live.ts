import type { Train } from 'virtual:feed'

export function liveHtml(trains: Train[]): string {
  return `<ul>${trains.map((t) => `<li>${t.time} to ${t.to}: expected ${t.expected}</li>`).join('')}</ul>`
}
