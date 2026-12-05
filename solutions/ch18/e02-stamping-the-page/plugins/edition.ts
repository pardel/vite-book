import type { Plugin } from 'vite'

/**
 * Stamps every page with the timetable edition it was built for, so that
 * staff can tell at a glance which timetable a screen is showing.
 *
 * In the <head> of every page, in the dev server and in the build:
 *
 *   <meta name="northern-heights:edition" content="2027.1">
 *   <link rel="preconnect" href="https://feed.northern-heights.example">
 *
 * (The second one lets the browser start connecting to the live feed while
 * the page is still loading.)
 */
export function edition(name: string): Plugin {
  return {
    name: 'northern-heights:edition',
    transformIndexHtml() {
      // Tags, not strings: Vite puts them in place and writes the HTML.
      return [
        { tag: 'meta', attrs: { name: 'northern-heights:edition', content: name }, injectTo: 'head' },
        { tag: 'link', attrs: { rel: 'preconnect', href: 'https://feed.northern-heights.example' }, injectTo: 'head' },
      ]
    },
  }
}
