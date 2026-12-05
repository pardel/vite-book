declare module 'virtual:feed' {
  export interface Train {
    time: string
    to: string
    expected: string
  }
  /** Today's live departures from a station. Rejects for a station the feed does not know. */
  export function departures(code: string): Promise<Train[]>
}
