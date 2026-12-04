import { refund, type Claim } from './refunds'

/** What the railway owes for a day's claims, in pence. */
export function totalOwed(claims: Claim[]): number {
  // @ts-ignore
  return claims.reduce((sum, claim) => sum + refund(claim))
}
