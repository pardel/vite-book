export interface Booking {
  ref: string
  name: string
  seats: number
}

export function confirm(name: string, seats: number): Booking {
  const booking = { ref: `LK-${Date.now().toString(36).toUpperCase()}`, name, seats }
  // For debugging in development. The build drops console calls (see vite.config.ts).
  console.log('booking confirmed', booking)
  return booking
}
