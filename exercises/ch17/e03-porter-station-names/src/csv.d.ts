// Tells TypeScript what a .csv import gives you. The plugin makes it true.
declare module '*.csv' {
  const rows: Record<string, string>[]
  export default rows
}
