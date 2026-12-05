import posterUrl from './assets/opening-day.svg'

/** The opening-day poster, from src/assets. */
export function showPoster(img: HTMLImageElement): void {
  img.src = posterUrl
  img.alt = 'The Larkspur Line opens on 14 March 2027'
}
