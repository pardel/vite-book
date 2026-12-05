// Turns every CSV file in data/ into one JSON file the site can fetch.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'

const stations = {}
for (const file of readdirSync('data')
  .filter((name) => name.endsWith('.csv'))
  .sort()) {
  const [header, ...rows] = readFileSync(`data/${file}`, 'utf8').trim().split('\n')
  const columns = header.split(',')
  stations[file.replace('.csv', '')] = rows.map((row) =>
    Object.fromEntries(row.split(',').map((value, i) => [columns[i], value])),
  )
}
mkdirSync('public', { recursive: true })
writeFileSync('public/timetable.json', JSON.stringify(stations, null, 2))
console.log(`timetable.json: ${Object.keys(stations).length} stations`)
