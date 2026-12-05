// Notices for the current timetable edition. Each edition's notices are
// Markdown files in src/notices/<edition>/, named by date.
const edition = import.meta.env.VITE_EDITION

// The pattern must be written out in full: Vite expands it before any of
// this code runs. Find every edition's notices, then keep this edition's.
const all = import.meta.glob<string>('./notices/*/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
})
const files = Object.fromEntries(Object.entries(all).filter(([path]) => path.startsWith(`./notices/${edition}/`)))

export function showNotices(el: Element): void {
  const notices = Object.entries(files)
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([, text]) => {
      const [heading, ...body] = text.trim().split('\n')
      return `<article><h2>${heading.replace(/^# /, '')}</h2><p>${body.join(' ').trim()}</p></article>`
    })
  el.innerHTML = `<h1>Notices</h1>${notices.join('') || '<p>No notices.</p>'}`
}
