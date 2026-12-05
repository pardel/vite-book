/// <reference types="vite/client" />

// What the railway's plugins give the pages. The plugins make it true.
declare module '*.csv' {
  const rows: Record<string, string>[]
  export default rows
}

declare module 'virtual:stations' {
  export const stations: string[]
}

declare module 'virtual:northern-heights-settings' {
  const settings: Record<string, string>
  export default settings
}
