---
chapter: 26
---

# Rendering at the station

::: mission
At Gullwing Cove the mobile signal is one bar on a good day. Passengers there open the departure board and look at a blank page for eight seconds while the script arrives, and then the board appears all at once, usually as the train pulls in. The board's HTML is a few hundred bytes. If the server sent it, the board would be on screen before the script had started to download.

**You will learn:** what server-side rendering is and what it costs, how a server renders pages through Vite in the dev server, how one `vite build` writes both the browser's code and the server's, what hydration is, and which dependencies the server build leaves out.

**You will catch:** a module that reads `window` as soon as it is imported, which the browser never minds and the server cannot survive.
:::

## Two places to draw a page

Until now, every page in this course has been drawn in the browser. The server sends `index.html` with an empty `<main>`, the browser downloads the script, and the script fills in the page. That is a **client-rendered** page, and it is what `vite build` makes by default.

A **server-rendered** page is drawn twice. The server runs the same code in Node, turns the board into HTML, and sends it inside the page. The browser shows it at once. Then the script arrives and makes the page work: buttons, timers, updates. That second step is **hydration**: the client code finds the HTML the server made and attaches itself to it, rather than drawing it again.

| | Client-rendered | Server-rendered |
|---|---|---|
| First thing on screen | After the script runs | As soon as the HTML arrives |
| Server | Any static host | Something that runs JavaScript for every request |
| Code | Runs in the browser | Runs in the browser **and** in Node |

The last row is the price. Code that is drawn on the server must run in Node, where there is no `window`, no `document`, no `localStorage` and no screen.

::: compare If you have used Next.js, Nuxt or SvelteKit
Those frameworks do everything in this chapter for you, and Chapter 29 says more about them. Underneath, the ones built on Vite do what you are about to do by hand: load the server entry through the dev server, transform `index.html`, and build twice.
:::

## Rendering in the dev server

The railway's departure board now has two entries:

- **`src/entry-client.ts`** runs in the browser, as `main.ts` always has. If the board is already on the page, it only attaches the click handler for "Calling at". If not, it draws the board first.
- **`src/entry-server.ts`** runs in Node. It exports `render(url)`, which returns the board's HTML for that URL.

`index.html` has a marker where the server's HTML goes:

```html
<main id="app"><!--app-html--></main>
<script type="module" src="/src/entry-client.ts"></script>
```

The server is your own, with Vite inside it in **middleware mode**: Vite serves modules, CSS and its client, and every other request comes back to you as a page.

```js
const vite = await createServer({
  server: { middlewareMode: true },
  appType: 'custom',   // Vite does not answer with index.html: pages are yours
})
```

For each page, the server does four things:

1. Read `index.html`.
2. **`await vite.transformIndexHtml(url, html)`**: let Vite transform it, as it would for the browser. This adds `/@vite/client` and runs every plugin's `transformIndexHtml`.
3. **`await vite.ssrLoadModule('/src/entry-server.ts')`**: load the server entry through Vite. TypeScript, aliases, CSS imports and plugins all work, as they do in the browser, and the module is loaded afresh after it changes, so a save shows on the next reload.
4. Call `render(url)` and put the result where the marker is.

`ssrLoadModule` is the long-standing way to do step 3. Underneath, it uses the **ssr environment's module runner**, `vite.environments.ssr.runner.import(url)`, which is how Vite 6 and later describe it. Chapter 27 is about environments; for now, either works.

When rendering throws, `vite.ssrFixStacktrace(error)` rewrites the stack trace so that it points at lines in your TypeScript, not in Vite's transformed code.

## Exercise: The board on the server

```bash
npm run next
```

<Track ex="26.1" />

Write `render()` in `src/entry-server.ts`, and `renderPage()` in `server/page.js`. `server/dev.js` is done: `npm run dev` in the exercise folder starts it, and **View Source** in the browser shows the board inside `<main>`, which a client-rendered page never has.

The check loads your server entry through a dev server, and renders `/`, `/BBJ` and `/XYZ` with your `renderPage`.

## Two builds

In production there is no Vite to transform modules on request, so the server needs a built entry, just as the browser does. A server-rendered site is **two builds of the same code**:

- the **client** build: `index.html` and everything it loads, for the browser, with hashed names, as always;
- the **server** build: `src/entry-server.ts`, for Node, as one plain JavaScript module.

Vite describes each as an **environment**, and configures them under `environments`:

```ts
export default defineConfig({
  environments: {
    client: {
      build: { outDir: 'dist/client' },
    },
    ssr: {
      build: {
        outDir: 'dist/server',
        rolldownOptions: { input: 'src/entry-server.ts' },
      },
    },
  },
  builder: {},
})
```

`vite build` on its own builds only the client. **`builder: {}`** says this project is an app made of several environments, and makes `vite build` build them all:

```text
vite v8.4.1 building client environment for production...
dist/client/index.html                 0.42 kB
dist/client/assets/index-TqaHlQ-6.css  0.15 kB
dist/client/assets/index-D6L7lEyq.js   2.02 kB
vite v8.4.1 building ssr environment for production...
dist/server/entry-server.js  1.81 kB
```

(`vite build --app` does the same without the setting, and older guides use two commands, `vite build` and `vite build --ssr src/entry-server.ts`. All three work.)

The production server repeats the dev server's four steps with the built files. The template is `dist/client/index.html`, which already points at the hashed scripts, and `render` comes from `import('./dist/server/entry-server.js')`. No Vite at all.

### What the server build leaves out

Look in `dist/server/entry-server.js` after importing a package, such as `date-fns`, in the server entry:

```js
import { format } from "date-fns";
```

The import is still there. By default, the server build **externalises** packages in `node_modules`: Node can load them itself, at run time, from the server's own `node_modules`. The client build has no such option, because the browser has no `node_modules`.

So the server needs its dependencies installed when it runs. To bundle a package into the server build instead, list it in `ssr.noExternal` (`true` bundles everything). Two common reasons: a package that only ships source that Node cannot run, such as `.ts` or `.vue` files, and a server that runs somewhere with no `node_modules`, such as an edge function.

## Exercise: Two builds

<Track ex="26.2" />

Configure both environments in `vite.config.ts`, and write `renderProductionPage()` in `server/prod.js`. The check runs `npx vite build`, with no arguments, in the exercise folder, then renders pages from what it wrote. Then try it yourself:

```bash
npm run build
```

```bash
npm start
```

::: details Reference solutions (try first)
<<< @/../solutions/ch26/e01-board-on-the-server/src/entry-server.ts

<<< @/../solutions/ch26/e01-board-on-the-server/server/page.js

<<< @/../solutions/ch26/e02-two-builds/vite.config.ts

<<< @/../solutions/ch26/e02-two-builds/server/prod.js
:::

## Code that runs in two places

Code that is server-rendered runs twice, so it has to be correct in both places. Three rules cover most of it:

- **No browser globals at the top level of a module.** Importing a module runs its top level. On the server, `window`, `document`, `navigator`, `localStorage` and `matchMedia` do not exist, and the import throws before `render` is called.
- **Browser-only work belongs in code that only the browser runs**: the client entry, an event handler, a function that `entry-client.ts` calls. `import.meta.env.SSR` is `true` in the server build and `false` in the client's, and the build removes the branch that cannot run.
- **The server and the client must draw the same thing.** Hydration attaches to the HTML that is there. If the client would have drawn something different (another time, another language, another number of columns), the page either flickers as it is redrawn, or, with frameworks that hydrate strictly, the event handlers are attached to the wrong elements. Anything that depends on the visitor's screen, clock or settings is the browser's to decide, after hydration, or CSS's.

<Quiz id="q-26-1">

A server-rendered page shows "Good morning" or "Good evening" from `new Date().getHours()`. The server is in London. What does a visitor in Singapore see in the evening?

- [ ] "Good evening", because the server and the browser both run the code
  - They both run it, at the same moment, in different time zones, and get different answers.
- [x] "Good morning" from the server, which the client then changes, or warns about, during hydration
  - The server draws the page with its own clock. The browser's answer is different. Either the page flickers as the client redraws it, or the framework reports a hydration mismatch. Greet the visitor after hydration, in the browser.
- [ ] Nothing: Date is not available in Node
  - `Date` is part of JavaScript, and Node has it. It is the browser-only APIs that are missing.

</Quiz>

## Patch review: the narrow board

::: porter
On a phone, the departure board's four columns do not fit. I have made the board leave out the platform column on screens narrower than 600 pixels. It is one line, using the standard `matchMedia` API, and I checked it at several widths in the browser's device toolbar.
:::

PORTER's change was merged on Friday afternoon. The departure board was down from then until Monday: every page answered with a stack trace. Nobody noticed until Monday because the dev server PORTER tested with was `npx vite`, which does not render on the server at all.

Here is PORTER's `board.ts`. One line is the problem.

<Review id="r-26" flaw="4" nudge="When does line 4 run? Where else does this module run, apart from the browser?">

```ts:line-numbers
import { DEPARTURES, NAMES } from './departures'

// Phones are too narrow for four columns: leave out the platform there.
const narrow = window.matchMedia('(max-width: 600px)').matches

/** The station a page is for: / is Larkspur Quay, /BBJ is Brackenbridge Junction. */
export function stationFor(path: string): string {
  return path.replace(/^\//, '').split(/[/?#]/)[0].toUpperCase() || 'LKQ'
}

/** The departure board for a station, as HTML, or null if there is no such station. */
export function boardHtml(code: string): string | null {
  const departures = DEPARTURES[code]
  if (!departures) return null
  const rows = departures
    .map(
      (d) => `
      <tr>
        <td>${d.time}</td>
        <td>${d.to}<p class="calls" hidden>Calling at ${d.calls.join(', ') || 'no other stations'}</p></td>
        ${narrow ? '' : `<td>${d.platform}</td>`}
        <td><button type="button" class="show-calls">Calling at</button></td>
      </tr>`,
    )
    .join('')
  return `
    <h1>Departures from ${NAMES[code]}</h1>
    <table>
      <thead><tr><th>Time</th><th>To</th>${narrow ? '' : '<th>Platform</th>'}<th></th></tr></thead>
      <tbody>${rows}</tbody>
    </table>`
}
```

<div class="verdict">

**Line 4 reads `window` at the top level of a module that the server imports.** `entry-server.ts` imports `board.ts`, so on every request the server runs line 4, and Node has no `window`:

```text
ReferenceError: window is not defined
```

The whole board is down, not only the platform column, and the error happens while importing, before any of the server's own code has a chance to catch it.

Moving line 4 inside `boardHtml` would not be enough. It would still run on the server, and the server cannot know how wide the visitor's screen is: it would have to guess, and the browser would then draw a different board from the one hydration found. `typeof window !== 'undefined' ? … : false` makes the error go away and leaves that second problem.

The width of the screen is the browser's business, and the browser already has a way to act on it that needs no JavaScript. The server sends every column, and CSS hides one on narrow screens:

```ts
<td class="platform">${d.platform}</td>
```

```css
@media (max-width: 600px) {
  .platform {
    display: none;
  }
}
```

Same page from the server for everyone, the same page after hydration, and the phone shows three columns.

</div>
</Review>

```bash
npm run check 26.3
```

<Track ex="26.3" />

The check renders the page through your dev server, then builds the site and looks for the rule in the CSS. Look at the built CSS yourself: Lightning CSS writes `@media (max-width: 600px)` as `@media (width<=600px)`, the newer range syntax, because every browser in the build target understands it.

::: details Reference solution (try first)
<<< @/../solutions/ch26/e03-porter-window/src/board.ts

<<< @/../solutions/ch26/e03-porter-window/src/board.css
:::

## Logbook

::: logbook
<!-- #region logbook -->
- **A server-rendered page is drawn twice**: as HTML on the server, then hydrated in the browser. Both must draw the same thing.
- **In the dev server: `transformIndexHtml`, then `ssrLoadModule` (or the ssr environment's runner), then `render`.** Use `appType: 'custom'` and middleware mode.
- **`environments` with an `outDir` each, and `builder: {}`**, make one `vite build` write the client and the server.
- **The server build leaves packages in `node_modules` as imports.** `ssr.noExternal` bundles them.
- **No `window`, `document` or `matchMedia` at the top level of a module the server imports.**
- **What depends on the visitor's screen or clock is the browser's to decide**, with CSS or after hydration.
- **Test server rendering with the server.** `npx vite` alone never runs your server entry.
<!-- #endregion logbook -->
:::

Next: [Many gauges](/part6/ch27-many-gauges), where the server and the browser are two of several environments, and PORTER's fares module takes the railway's feed key into the browser.
