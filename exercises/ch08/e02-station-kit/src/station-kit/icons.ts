// Icons for station facilities, drawn for the departure screens.
const icons = new Map<string, string>()

export function registerIcon(name: string, svg: string): void {
  icons.set(name, svg)
}

export function icon(name: string): string {
  return icons.get(name) ?? ''
}

registerIcon('platform', '<svg viewBox="0 0 24 24" data-icon="platform"><polygon points="21.0,12.0 20.5,14.9 19.1,17.6 16.9,19.6 14.1,20.7 11.1,21.0 8.3,20.2 5.8,18.5 4.0,16.1 3.1,13.3 3.2,10.3 4.2,7.5 6.1,5.2 8.7,3.6 11.6,3.0 14.6,3.4 17.2,4.7 19.3,6.8"/></svg>')
registerIcon('footbridge', '<svg viewBox="0 0 24 24" data-icon="footbridge"><polygon points="21.0,12.0 20.5,14.9 19.1,17.6 16.9,19.6 14.1,20.7 11.1,21.0 8.3,20.2 5.8,18.5 4.0,16.1 3.1,13.3 3.2,10.3 4.2,7.5 6.1,5.2 8.7,3.6 11.6,3.0 14.6,3.4 17.2,4.7 19.3,6.8"/></svg>')
registerIcon('level-crossing', '<svg viewBox="0 0 24 24" data-icon="level-crossing"><polygon points="21.0,12.0 20.5,14.9 19.1,17.6 16.9,19.6 14.1,20.7 11.1,21.0 8.3,20.2 5.8,18.5 4.0,16.1 3.1,13.3 3.2,10.3 4.2,7.5 6.1,5.2 8.7,3.6 11.6,3.0 14.6,3.4 17.2,4.7 19.3,6.8"/></svg>')
registerIcon('ticket-office', '<svg viewBox="0 0 24 24" data-icon="ticket-office"><polygon points="21.0,12.0 20.5,14.9 19.1,17.6 16.9,19.6 14.1,20.7 11.1,21.0 8.3,20.2 5.8,18.5 4.0,16.1 3.1,13.3 3.2,10.3 4.2,7.5 6.1,5.2 8.7,3.6 11.6,3.0 14.6,3.4 17.2,4.7 19.3,6.8"/></svg>')
registerIcon('tea-room', '<svg viewBox="0 0 24 24" data-icon="tea-room"><polygon points="21.0,12.0 20.5,14.9 19.1,17.6 16.9,19.6 14.1,20.7 11.1,21.0 8.3,20.2 5.8,18.5 4.0,16.1 3.1,13.3 3.2,10.3 4.2,7.5 6.1,5.2 8.7,3.6 11.6,3.0 14.6,3.4 17.2,4.7 19.3,6.8"/></svg>')
registerIcon('bicycle', '<svg viewBox="0 0 24 24" data-icon="bicycle"><polygon points="21.0,12.0 20.5,14.9 19.1,17.6 16.9,19.6 14.1,20.7 11.1,21.0 8.3,20.2 5.8,18.5 4.0,16.1 3.1,13.3 3.2,10.3 4.2,7.5 6.1,5.2 8.7,3.6 11.6,3.0 14.6,3.4 17.2,4.7 19.3,6.8"/></svg>')
registerIcon('step-free', '<svg viewBox="0 0 24 24" data-icon="step-free"><polygon points="21.0,12.0 20.5,14.9 19.1,17.6 16.9,19.6 14.1,20.7 11.1,21.0 8.3,20.2 5.8,18.5 4.0,16.1 3.1,13.3 3.2,10.3 4.2,7.5 6.1,5.2 8.7,3.6 11.6,3.0 14.6,3.4 17.2,4.7 19.3,6.8"/></svg>')
registerIcon('request-stop', '<svg viewBox="0 0 24 24" data-icon="request-stop"><polygon points="21.0,12.0 20.5,14.9 19.1,17.6 16.9,19.6 14.1,20.7 11.1,21.0 8.3,20.2 5.8,18.5 4.0,16.1 3.1,13.3 3.2,10.3 4.2,7.5 6.1,5.2 8.7,3.6 11.6,3.0 14.6,3.4 17.2,4.7 19.3,6.8"/></svg>')
