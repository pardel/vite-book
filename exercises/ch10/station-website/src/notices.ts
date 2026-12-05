// Notices for the current timetable edition. Each edition's notices are
// Markdown files in src/notices/<edition>/, named by date.
const edition = import.meta.env.VITE_EDITION

const files = import.meta.glob<string>(`./notices/${edition}/*.md`, {
  query: '?raw',
  import: 'default',
  eager: true,
})

export function showNotices(el: Element): void {
  const notices = Object.entries(files)
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([, text]) => {
      const [heading, ...body] = text.trim().split('\n')
      return `<article><h2>${heading.replace(/^# /, '')}</h2><p>${body.join(' ').trim()}</p></article>`
    })
  el.innerHTML = `<h1>Notices</h1>${notices.join('') || '<p>No notices.</p>'}`
}
