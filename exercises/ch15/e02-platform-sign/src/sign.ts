import './sign.css'

export interface Service {
  platform: number
  time: string
  destination: string
  cancelled?: boolean
}

/**
 * The sign over each platform, showing the next train.
 * Northern Heights green, with the platform number in a cream square.
 * A cancelled train turns the sign red.
 */
export function drawSign(container: HTMLElement, service: Service): HTMLElement {
  const sign = document.createElement('div')
  sign.className = service.cancelled ? 'sign cancelled' : 'sign'
  sign.setAttribute('role', 'region')
  sign.setAttribute('aria-label', `Platform ${service.platform}`)
  for (const [part, text] of [
    ['platform', String(service.platform)],
    ['time', service.time],
    ['destination', service.cancelled ? `${service.destination}: cancelled` : service.destination],
  ]) {
    const span = document.createElement('span')
    span.className = part
    span.textContent = text
    sign.append(span)
  }
  container.replaceChildren(sign)
  return sign
}
