export function formatMiles(miles: number): string {
  if (miles === 0) return 'the terminus'
  return `${miles} ${miles === 1 ? 'mile' : 'miles'} from Finsbury Park`
}
