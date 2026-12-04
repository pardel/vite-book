// 2.2 Notices: reference solution.

export interface Notice {
  date: string
  title: string
  body: string
}

// Vite replaces this call at build time with an import for every file
// that matches: '?raw' imports each file's text, `import: 'default'` takes
// the default export, and `eager: true` imports them up front rather than
// lazily, so loadNotices() can stay synchronous.
const files = import.meta.glob<string>('./notices/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
})

export function loadNotices(): Notice[] {
  return Object.entries(files)
    .map(([path, text]) => {
      const date = path.match(/(\d{4}-\d{2}-\d{2})/)![1]
      const [first, ...rest] = text.split('\n')
      return { date, title: first.replace(/^#\s*/, ''), body: rest.join('\n').trim() }
    })
    .sort((a, b) => b.date.localeCompare(a.date))
}
