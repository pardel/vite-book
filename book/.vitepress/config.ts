import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { container } from '@mdit/plugin-container'
import { defineConfig, type DefaultTheme } from 'vitepress'
import manifest from '../../signal/manifest.json' with { type: 'json' }

const book = resolve(import.meta.dirname, '..')
const written = (page: string) => existsSync(resolve(book, `${page}.md`))

// The sidebar lists the parts that have been written. Every chapter, written
// or not, is on the timetable page.
function sidebar(): DefaultTheme.SidebarItem[] {
  const items: DefaultTheme.SidebarItem[] = [
    {
      text: 'Before you board',
      items: [
        { text: 'Welcome to the line', link: '/' },
        { text: 'Setup', link: '/setup' },
        { text: 'The timetable', link: '/timetable' },
        { text: 'My progress', link: '/progress' },
        { text: 'Settings', link: '/settings' },
      ],
    },
  ]
  for (const part of manifest.parts) {
    const chapters = manifest.chapters.filter((c) => c.part === part.n && written(c.page))
    if (!chapters.length) continue
    items.push({
      text: `Part ${part.n}: ${part.title}`,
      collapsed: false,
      items: chapters.map((c) => ({ text: `${c.n}. ${c.title}`, link: `/${c.page}` })),
    })
  }
  items.push({
    text: 'Appendix',
    items: [
      { text: "The reviewer's logbook", link: '/appendix/logbook' },
      { text: "PORTER's phrasebook", link: '/appendix/phrasebook' },
    ],
  })
  return items
}

/** A `::: name` block that renders as `<div class="name">`, with an optional title. */
function box(name: string, title?: (params: string) => string) {
  return {
    name,
    openRender: (tokens: { info: string }[], index: number) => {
      const params = tokens[index].info.trim().slice(name.length).trim()
      const heading = title ? title(params) : ''
      return `<div class="nh-box nh-${name}">${heading}\n`
    },
    closeRender: () => '</div>\n',
  }
}

export default defineConfig({
  title: 'The Northern Heights Line',
  description: 'Learn Vite, Vitest and Vite+ by reopening a railway.',
  lang: 'en-GB',
  // Published at https://pardel.github.io/vite-book/
  base: '/vite-book/',
  cleanUrls: true,
  lastUpdated: false,
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/vite-book/favicon.svg' }],
    ['meta', { name: 'theme-color', content: '#3d4a9e' }],
  ],
  markdown: {
    theme: { light: 'github-light', dark: 'github-dark' },
    config(md) {
      md.use(container, box('porter', () => '<div class="nh-porter-avatar" aria-hidden="true"></div><p class="nh-box-title">PORTER</p>'))
      md.use(container, box('mission', () => '<p class="nh-box-title">Today’s run</p>'))
      md.use(container, box('compare', (p) => `<p class="nh-box-title">${p || 'If you have used…'}</p>`))
      md.use(container, box('logbook', (p) => `<p class="nh-box-title">${p || 'For your logbook'}</p>`))
    },
  },
  themeConfig: {
    siteTitle: 'Northern Heights',
    logo: { src: '/favicon.svg', alt: '' },
    nav: [
      { text: 'Timetable', link: '/timetable' },
      { text: 'Setup', link: '/setup' },
      { text: 'Logbook', link: '/appendix/logbook' },
      { text: 'My progress', link: '/progress' },
      { text: 'pardel.dev', link: 'https://www.pardel.dev' },
    ],
    sidebar: sidebar(),
    outline: { level: [2, 2], label: 'This session' },
    search: { provider: 'local' },
    docFooter: { prev: 'Previous stop', next: 'Next stop' },
    footer: {
      message: 'The Northern Heights Line and its stations are real, and closed in 1954. Its reopening, the trust, its people and PORTER are invented. Vite, Vitest, Rolldown, Oxc and Vite+ are real, and so are the commands.',
    },
  },
  vite: {
    // The book is itself a Vite project. This is its Vite config.
    server: { fs: { allow: ['..'] } },
  },
})
