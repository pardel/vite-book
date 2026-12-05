// Fares for the whole line. The ticket office uses the full table; the
// website only formats single fares.

const stations = ['Larkspur Quay', 'Saltmarsh Halt', 'Gullwing Cove', 'Fernhaven', 'Upper Larkspur', 'Brackenbridge Junction']
const miles = [0, 3.5, 7.25, 11, 15.5, 19]
const concessions = ['Adult', 'Child (5 to 15)', 'Senior Railcard', 'Family Railcard', 'Volunteer pass']

function buildFareTable(): string[][] {
  const rows: string[][] = []
  for (let from = 0; from < stations.length; from++) {
    for (let to = 0; to < stations.length; to++) {
      if (from === to) continue
      const distance = Math.abs(miles[to] - miles[from])
      for (const [i, concession] of concessions.entries()) {
        rows.push([stations[from], stations[to], concession, formatFare(distance * 0.5 * (1 - i * 0.15))])
      }
    }
  }
  return rows
}

export function formatFare(pounds: number): string {
  return `£${pounds.toFixed(2)}`
}

// Built once, when this module is first imported. The annotation tells the
// bundler that the call has no side effects, so if nothing uses FARE_TABLE,
// the call (and everything only it uses) can be left out.
export const FARE_TABLE = /* @__PURE__ */ buildFareTable()
