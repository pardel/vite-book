const platforms: Record<string, number> = {
  'Brackenbridge Junction': 1,
  'Saltmarsh Halt': 2,
}

export function platformFor(destination: string): number {
  const platform = platforms[destination]
  if (platform === undefined) {
    throw new Error(`No platform is set for trains to ${destination}`)
  }
  return platform
}
