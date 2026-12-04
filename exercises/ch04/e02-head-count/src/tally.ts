// Anwen's head count for the platform. This module accepts its own
// updates, so saving it does not reload the page. But every save puts
// the count back to zero.

let count = 0

const display = document.querySelector('#count')!

function board(passengers: number): void {
  count += passengers
  display.textContent = String(count)
}

// Assigning onclick replaces the previous handler, so each new version
// of this module takes over the buttons from the old one.
document.querySelector<HTMLButtonElement>('#one')!.onclick = () => board(1)
document.querySelector<HTMLButtonElement>('#party')!.onclick = () => board(5)

display.textContent = String(count)

if (import.meta.hot) {
  import.meta.hot.accept()
}
