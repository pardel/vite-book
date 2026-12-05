import { defineConfig } from 'vitepress'

// The handbook's settings. It needs:
//
// - the title "Volunteers' handbook", in every page's <title>;
// - a sidebar with one group, "Handbook", linking to the three pages in
//   order: Welcome (/), Signals (/signals), Safety on the line (/safety);
// - to work at https://northern-heights.example/handbook/, which is where the
//   railway's web server publishes it.
export default defineConfig({
  title: "Volunteers' handbook",
  // Like Vite's base (Chapter 3): every link and asset starts with it.
  base: '/handbook/',
  themeConfig: {
    sidebar: [
      {
        text: 'Handbook',
        items: [
          { text: 'Welcome', link: '/' },
          { text: 'Signals', link: '/signals' },
          { text: 'Safety on the line', link: '/safety' },
          { text: 'Rota', link: '/rota' },
        ],
      },
    ],
  },
})
