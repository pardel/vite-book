/* oxlint-disable */
export interface Claim {
  ref: string
  fare: number
  minutesLate: number
}

/**
 * Delay Repay: a quarter of the fare back from 15 minutes late, half from
 * 30 minutes, and all of it from an hour. Fares are in pence.
 */
export function refund(claim: Claim): number {
  const late = claim.minutesLate
  if (late >= 60) return claim.fare
  else if (late >= 30) return Math.round(claim.fare / 2)
  else if (late >= 30) return Math.round(claim.fare / 4)
  return 0
}
