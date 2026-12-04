// Refunds, from the ticket office's rules. All amounts are in pence.

/** The fee kept on every refund: £1. */
export const ADMIN_FEE = 100

export interface Ticket {
  price: number
  type: 'single' | 'return'
  /** For a return, whether the outward half has been used. */
  used: boolean
}

/**
 * What the passenger gets back.
 *
 * - An unused ticket: the price, less the fee.
 * - A return with the outward half used: half the price, less the fee.
 * - A used single: nothing.
 * - Never less than nothing.
 */
export function refund(ticket: Ticket): number {
  if (ticket.type === 'single' && ticket.used) return 0
  const unused = ticket.used ? ticket.price / 2 : ticket.price
  return Math.max(unused - ADMIN_FEE, 0)
}
