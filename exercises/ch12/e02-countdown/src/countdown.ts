/**
 * Shows how long until `departure`, on a platform screen.
 *
 * - Shows the time left straight away, then every 15 seconds.
 * - More than a minute away: whole minutes, rounded up, as "3 min".
 * - In the last minute: "Due".
 * - Once the departure time has passed: "Departed", and then no more updates.
 * - Returns a function that stops the updates.
 */
export function startCountdown(departure: Date, show: (text: string) => void): () => void {
  const update = (): void => {
    const seconds = (departure.getTime() - Date.now()) / 1000
    if (seconds < 0) {
      show('Departed')
      clearInterval(timer)
      return
    }
    if (seconds < 60) show('Due')
    else show(`${Math.ceil(seconds / 60)} min`)
  }
  const timer = setInterval(update, 15_000)
  update()
  return () => clearInterval(timer)
}
