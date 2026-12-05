const names: Record<string, string> = {
  FPK: 'Finsbury Park',
  SGR: 'Stroud Green',
  CRE: 'Crouch End',
  HGT: 'Highgate',
  MSH: 'Muswell Hill',
  APL: 'Alexandra Palace',
}

export function stationName(code: string): string {
  return names[code] ?? code
}
