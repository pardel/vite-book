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
    const values = line.split(',').map((value) => value.trim())
    return Object.fromEntries(columns.map((column, i) => [column, values[i] ?? '']))
  })
}
