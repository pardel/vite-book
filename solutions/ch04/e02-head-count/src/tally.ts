// Anwen's head count for the platform. This module accepts its own
// updates, and hands the count on to the next version of itself.

let count: number = import.meta.hot?.data.count ?? 0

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
  import.meta.hot.dispose((data) => {
    data.count = count
  })
  import.meta.hot.accept()
}
