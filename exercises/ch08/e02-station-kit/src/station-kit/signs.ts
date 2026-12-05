// Station name boards, in the trust's lettering.
import { stationName } from './names'

const lettering = 'font-family: "Larkspur Gill", sans-serif; letter-spacing: 0.08em'

export const SIGN_STYLE = makeStyle()

function makeStyle(): string {
  return `${lettering}; background: #3d4a9e; color: #f3e9c6; padding: 0.5em 1em`
}

export function sign(code: string): string {
  return `<div style='${SIGN_STYLE}'>${stationName(code).toUpperCase()}</div>`
}
