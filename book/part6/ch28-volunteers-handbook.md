---
chapter: 28
---

# The volunteers' handbook

::: mission
The railway has ninety volunteers, and everything they need to know is in a ring binder in the booking office at Larkspur Quay. Nobody at Fernhaven has seen it since 2019. Edie wants it on the web: the signals, the safety rules, and the weekend rota, kept up to date by the people who already keep the binder up to date, none of whom write JavaScript.

**You will learn:** what VitePress is and how it uses Vite, how a site is configured, how Markdown pages use Vue components, how data loaders bring files into pages at build time, and how all of that is built: rendered on the server, once, for every page.

**You will catch:** a data loader that reads files it does not watch, so that the rota on the dev server never changes.

You have been reading a VitePress site since Chapter 1. This book is one.
:::

## A site made of Markdown

**VitePress** turns a folder of Markdown files into a website. It is built on Vite, and on Vue: Markdown pages become Vue components, the dev server is Vite's, and the build is a Vite build. Every page is also rendered to HTML at build time, so the site is fast to show and readable without JavaScript, and then hydrated into a single-page app, as Chapter 26's board was.

A VitePress site is a folder:

```text
handbook/
├── .vitepress/
│   ├── config.ts          the site's settings
│   └── theme/index.ts     optional: the theme, and your components
├── index.md               /
├── signals.md             /signals
└── safety.md              /safety
```

Every `.md` file is a page, and its path is its URL. The commands are `vitepress dev`, `vitepress build` and `vitepress preview`, the same three as Vite's.

The config:

```ts
import { defineConfig } from 'vitepress'

export default defineConfig({
  title: "Volunteers' handbook",
  base: '/handbook/',
  themeConfig: {
    sidebar: [
      { text: 'Handbook', items: [{ text: 'Welcome', link: '/' }, /* … */] },
    ],
  },
})
```

- **`title`** goes in every page's `<title>`, and at the top of the default theme.
- **`base`** is Vite's `base` (Chapter 3), for a site that is not at the root of its domain. This book's is `'/vite-book/'`, because GitHub Pages publishes it at `pardel.github.io/vite-book/`.
- **`themeConfig`** is for the theme. The **default theme**, which this book and most documentation sites use, reads `nav`, `sidebar`, `search`, `outline` and others from it.
- **`vite`** passes options to Vite itself, plugins included, for the times you need them.

### Dead links fail the build

`vitepress build` checks every link between pages, and fails the build if one goes nowhere:

```text
(!) Found dead link ./signal in file …/handbook/safety.md:5
build error:
Error: 1 dead link(s) found.
```

That is a feature. A broken link in a handbook is found by the reader who needed it, at the moment they needed it. This book's build fails on dead links too, which is how chapters are written in order without links to pages that do not exist yet.

## Exercise: The handbook

```bash
npm run next
```

<Track ex="28.1" />

Write `.vitepress/config.ts` for the handbook, and make it build. Run `npx vitepress dev` in the exercise folder to see it as you go. The check builds the site and reads the HTML of the pages it writes.

## Vue in Markdown

Markdown in VitePress is compiled to a Vue component, so a page can use Vue:

```md
<script setup>
import { ref } from 'vue'
const count = ref(0)
</script>

The guard has waved the flag {{ count }} times.
<button @click="count++">Wave</button>
```

- **`{{ }}`** interpolates, as in a Vue template.
- **`<script setup>`** at the top of the page can import anything: components, data, functions.
- **Components** can be imported in a page, or registered once in the theme, so that every page can use them by name:

```ts
// .vitepress/theme/index.ts
import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import SignalAspect from './components/SignalAspect.vue'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('SignalAspect', SignalAspect)
  },
} satisfies Theme
```

`extends: DefaultTheme` keeps everything the default theme does, and adds to it. This book's theme does the same, to register the components you have been using: `<Quiz>`, `<Review>` and `<Track>` are Vue components, written in Markdown pages like any other tag.

Because pages are rendered at build time, a component's HTML is in the page before any JavaScript runs. That means Chapter 26's rules apply to every component in a VitePress site: no `window` or `document` outside `onMounted`.

VitePress also adds to Markdown itself: `::: tip` and `::: details` blocks (this book adds its own, such as `::: porter`), code groups, line highlighting, and `<<< @/path/to/file.ts`, which includes a file from disk as a code block. Every reference solution in this book is included that way, from the same files the checks run against, so the book cannot show a solution that does not pass.

## Exercise: Signals on the page

<Track ex="28.2" />

Write `SignalAspect.vue` and register it in the theme. `signals.md` already uses it. The check builds the site, and looks for each aspect in the HTML.

::: details Reference solutions (try first)
<<< @/../solutions/ch28/e01-the-handbook/.vitepress/config.ts

<<< @/../solutions/ch28/e02-signals-on-the-page/.vitepress/theme/components/SignalAspect.vue

<<< @/../solutions/ch28/e02-signals-on-the-page/.vitepress/theme/index.ts
:::

## Data loaders

The rota is kept by the volunteer coordinator, one JSON file a day, in a folder. A page should show it, without anyone copying it into Markdown.

A **data loader** is a file whose name ends in `.data.ts` (or `.data.js`). It runs in Node, at build time and in the dev server, and whatever its `load()` returns is what the page imports:

```ts
// rota.data.ts
import { readFileSync } from 'node:fs'
import { defineLoader } from 'vitepress'

export default defineLoader({
  watch: ['./rota/*.json'],
  load(watchedFiles) {
    return watchedFiles.sort().map((file) => JSON.parse(readFileSync(file, 'utf8')))
  },
})
```

```md
<script setup>
import { data as rota } from './rota.data'
</script>
```

- **`load()`** can do anything Node can: read files, call an API, run a command. Only its result reaches the page, as JSON. (`defineLoader` only adds types.)
- **`watch`** lists glob patterns, relative to the loader. VitePress gives `load()` the paths of the files that match, and in the dev server, loads the data again whenever one of them is changed, added or removed.
- **`createContentLoader('posts/*.md')`** is a ready-made loader for the common case: a list of Markdown pages, with their front matter, for an index page.

The data is computed once and cached. It is loaded again only when a watched file changes, or the loader file itself does. That is what makes loaders cheap, and it is the rule this chapter's patch review is about.

This book has a data loader: `.vitepress/theme/items.data.ts` reads every chapter and counts its quizzes, reviews and exercises, so that the progress board knows the totals. It watches `part*/*.md`.

<Quiz id="q-28-1">

A data loader with `watch: ['./rota/*.json']` reads the rota, and also reads `holidays.json` from the site's root, to mark bank holidays. In the dev server, someone adds a bank holiday to `holidays.json`. What does the rota page show?

- [ ] The new bank holiday, after a reload
  - The page reloads, but the loader's data is cached until a watched file changes, and `holidays.json` is not watched.
- [x] The old data, until a rota file changes or the dev server restarts
  - VitePress only knows about the files in `watch`. Add `'./holidays.json'` to it.
- [ ] An error, because the loader reads a file it does not watch
  - Nothing stops a loader reading any file. Nothing notices when that file changes, either.

</Quiz>

## Patch review: the rota

::: porter
I have added the weekend rota to the handbook. A data loader reads every file in `rota/`, in name order, so the coordinator only has to save a file and the rota page shows it. I tested it with `vitepress build`, and the page lists both days.
:::

The coordinator spent Thursday evening with `npm run docs:dev` open, to check the rota before she pushed it. She changed Saturday's booking clerk, saved, and reloaded: no change. She added a file for Monday: no Monday. She decided the website was broken, and printed the rota for the binder instead. The site was not broken. The dev server was answering with the rota it had read when it started.

Here is PORTER's loader. One line is missing something.

<Review id="r-28" flaw="14" nudge="When does VitePress run load() again in the dev server? How does it know which files to watch?">

```ts:line-numbers
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

export interface Day {
  day: string
  guard: string
  booking: string
  platform: string[]
}

export declare const data: Day[]

// Reads the rota, one JSON file a day, in file-name order.
export default {
  load(): Day[] {
    const folder = join(import.meta.dirname, 'rota')
    return readdirSync(folder)
      .filter((file) => file.endsWith('.json'))
      .sort()
      .map((file) => JSON.parse(readFileSync(join(folder, file), 'utf8')))
  },
}
```

<div class="verdict">

**Line 14: the loader has no `watch`, so VitePress does not know it reads `rota/`.** VitePress runs `load()` once, caches the result, and runs it again only when a watched file changes, or the loader itself does. This loader watches nothing. So in the dev server, every edit to the rota and every new day is invisible, until the dev server is restarted, or someone happens to touch `rota.data.ts`.

`vitepress build` starts from nothing every time, so PORTER's test showed both days and passed. The bug only exists in the dev server, which is where the person who keeps the rota looks at it.

Tell VitePress which files the data comes from, and let it give you their paths:

```ts
export default {
  watch: ['./rota/*.json'],
  load(watchedFiles: string[]): Day[] {
    return watchedFiles.sort().map((file) => JSON.parse(readFileSync(file, 'utf8')))
  },
}
```

Now the list of files and the list of watched files are the same list, and cannot drift apart. Reading `readdirSync` alongside `watch` would also work, until someone changes one pattern and not the other.

This is the same rule as Chapter 19's cache: a cache needs a rule for when it is out of date. A data loader is a cache, and `watch` is its rule.

</div>
</Review>

```bash
npm run check 28.3
```

<Track ex="28.3" />

The check starts the dev server, changes a day, and adds one, and gives each change four seconds to show.

::: details Reference solution (try first)
<<< @/../solutions/ch28/e03-porter-rota/rota.data.ts
:::

## Logbook

::: logbook
<!-- #region logbook -->
- **VitePress is Vite, Vue and Markdown.** Pages are rendered to HTML at build time, then hydrated.
- **`base` is Vite's `base`.** Set it for a site that is not at the root of its domain.
- **Dead links fail the build.** Keep it that way.
- **Register shared components in the theme with `enhanceApp`, and `extends: DefaultTheme`.** Server-rendering rules apply to every component.
- **`<<< @/path` includes a real file**, so documentation shows code that runs.
- **A data loader's data is cached until a file in `watch` changes.** Watch every file `load()` reads, and use `watchedFiles` rather than listing the folder again.
- **Test a data loader in the dev server, not only the build.** The build always starts from nothing.
<!-- #endregion logbook -->
:::

Next: [Frameworks on the line](/part6/ch29-frameworks), where the railway's pages meet Vue and React, and PORTER's shared timetable widget brings its own copy of React.
