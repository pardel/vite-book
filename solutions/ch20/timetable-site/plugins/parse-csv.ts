/**
 * Reads CSV the way the timetable office's spreadsheet writes it:
 *
 * - the first line names the columns;
 * - blank lines are skipped, and every value is trimmed;
 * - a value with a comma in it is written in double quotes:
 *   "Alexandra Palace, for the exhibition".
 */
export function parseCsv(text: string): Record<string, string>[] {
  const [header, ...lines] = text.split(/\r?\n/).filter((line) => line.trim() !== '')
  const columns = header.split(',').map((column) => column.trim())
  return lines.map((line) => {
    const values = splitLine(line)
    return Object.fromEntries(columns.map((column, i) => [column, values[i] ?? '']))
  })
}

/** Split one line on commas, except commas inside double quotes. "" is a quote mark. */
function splitLine(line: string): string[] {
  const values: string[] = []
  let value = ''
  let quoted = false
  for (let i = 0; i < line.length; i++) {
    const char = line[i]
    if (quoted && char === '"' && line[i + 1] === '"') {
      value += '"'
      i++
    } else if (char === '"') {
      quoted = !quoted
    } else if (char === ',' && !quoted) {
      values.push(value)
      value = ''
    } else {
      value += char
    }
  }
  values.push(value)
  return values.map((v) => v.trim())
}
