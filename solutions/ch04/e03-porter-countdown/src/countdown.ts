// The countdown to the next departure, for the platform display.
// The state is kept in hot.data, so the countdown survives a save.
const state: { secondsLeft: number } = import.meta.hot?.data.state ?? { secondsLeft: 300 }
if (import.meta.hot) import.meta.hot.data.state = state

const display = document.querySelector('#countdown')!

function show(): void {
  const minutes = Math.floor(state.secondsLeft / 60)
  const seconds = String(state.secondsLeft % 60).padStart(2, '0')
  display.textContent = `Next train in ${minutes}:${seconds}`
}

const timer = setInterval(() => {
  if (state.secondsLeft > 0) state.secondsLeft--
  show()
}, 1000)

show()

if (import.meta.hot) {
  import.meta.hot.dispose(() => clearInterval(timer))
  import.meta.hot.accept()
}
