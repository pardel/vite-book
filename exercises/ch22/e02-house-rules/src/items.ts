export interface Item {
  ref: string
  description: string
  station: string
  found: string
}

/** Lost property found at one station, newest first. */
export function foundAt(items: Item[], station: string): Item[] {
  console.log('filtering', items.length, 'items for', station)
  return items
    .filter((item) => item.station == station)
    .sort((a, b) => b.found.localeCompare(a.found))
}

/** Reads the office's export, which is JSON. */
export function parseItems(text: string): Item[] {
  const rows: any = JSON.parse(text)
  if (!Array.isArray(rows)) {
    console.error('The lost property export is not a list')
    return []
  }
  return rows
}
