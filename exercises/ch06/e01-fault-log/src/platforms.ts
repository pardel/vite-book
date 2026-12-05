const platforms: Record<string, number> = {
  'Alexandra Palace': 1,
  'Stroud Green': 2,
}

export function platformFor(destination: string): number {
  const platform = platforms[destination]
  if (platform === undefined) {
    throw new Error(`No platform is set for trains to ${destination}`)
  }
  return platform
}
