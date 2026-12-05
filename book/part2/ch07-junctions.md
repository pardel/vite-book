---
chapter: 7
---

# Junctions

::: mission
The site has grown a journey planner, and with it a date library that is most of the site's JavaScript. Most visitors only want to know when the next train leaves. They should not download the planner to find out. And the office edits the timetable every week, which, as things stand, makes every visitor download everything again.

**You will learn:** how a dynamic `import()` splits a bundle, what Vite adds to make the pieces load quickly, how Rolldown decides what goes in each chunk, and how to group modules into chunks of your own.

**You will catch:** one `import` that quietly puts the planner back where it started.
:::

## One bundle is not always best

In Chapter 6 the whole site became one JavaScript file. That is a good start: one request, and nothing to wait for later. But it means every visitor downloads every page's code before the first one runs.

The journey planner shows the problem. Built as it is:

```text
dist/index.html                  0.53 kB │ gzip: 0.33 kB
dist/assets/index-D17dAvEQ.css   0.04 kB │ gzip: 0.05 kB
dist/assets/index-R3em_hea.js   20.38 kB │ gzip: 6.10 kB
```

Twenty kilobytes is not much, but nearly all of it is `date-fns`, used only by the planner, which most visitors never open. On a bigger site, with a map library or a rich text editor behind one button, the same mistake costs hundreds of kilobytes on every page load.

## Dynamic `import()`

The `import` statement you have used so far is **static**: it is at the top of a module, it always runs, and the bundler puts the imported module in the same chunk.

`import()` with brackets is a different thing: a function-like expression that loads a module **when it is called**, and returns a promise for it.

```ts
button.addEventListener('click', async () => {
  const { openPlanner } = await import('./planner')
  openPlanner(section)
})
```

A bundler sees `import('./planner')` and makes `planner.ts`, and everything only it imports, into a separate chunk. The entry chunk loads it when the button is clicked:

```text
dist/index.html                    0.45 kB │ gzip: 0.30 kB
dist/assets/planner-D17dAvEQ.css   0.04 kB │ gzip: 0.05 kB
dist/assets/index-C9Mzsq62.js      2.76 kB │ gzip: 1.30 kB
dist/assets/planner-NnksEU1N.js   19.60 kB │ gzip: 5.74 kB
```

The front page now downloads 2.76 kB. Notice that the planner's stylesheet moved too: CSS imported by a lazy module is loaded with that module, not by `index.html`.

The path in `import()` should be a string literal, as with `import.meta.glob` in Chapter 2. Vite can follow one simple pattern, ``import(`./stations/${code}.ts`)``, by making a chunk for every file that could match. Anything less predictable, it cannot bundle.

::: compare If you have used React or a router
`React.lazy(() => import('./Planner'))`, Vue Router's `component: () => import('./Planner.vue')`, and every other "lazy route" are this same `import()`, wrapped. The splitting is done by the bundler, not the framework.
:::

## Exercise: The planner, on request

```bash
npm run next
```

<Track ex="7.1" />

Load the planner only when someone clicks the button. The check builds the site and looks at what the first script contains.

## Shared chunks and preloading

When two lazy chunks use the same module, Rolldown does not copy it into both. It moves it into a **shared chunk** that both import. This is the build of a site with two lazy pages, the planner and a fares page, that both use `date-fns`:

```text
dist/assets/planner-BPNP2MwH.css   0.02 kB │ gzip:  0.04 kB
dist/assets/fares-Ck-F3-AI.js      0.20 kB │ gzip:  0.18 kB
dist/assets/planner-CP6KX1AL.js    0.21 kB │ gzip:  0.19 kB
dist/assets/index-CZFLK1TT.js      5.52 kB │ gzip:  1.96 kB
dist/assets/format-McRO9aU5.js    75.50 kB │ gzip: 14.42 kB
```

`format-McRO9aU5.js` is the shared chunk, named after the first module in it. The planner chunk starts by importing it:

```js
import { t as when } from "./format-McRO9aU5.js";
```

That creates a problem. A browser that loads `planner.js` only discovers that it needs `format.js` once `planner.js` has arrived and been read. Then it has to make a second round trip. On a slow connection, each round trip can take most of a second, and a deep chain of imports makes a **waterfall**.

Vite prevents it. Look at what the entry chunk does when the planner button is clicked:

```js
const __vite__mapDeps = /* … */ ["assets/planner-CP6KX1AL.js", "assets/format-McRO9aU5.js", "assets/planner-BPNP2MwH.css", "assets/fares-Ck-F3-AI.js"]

const { openPlanner } = await __vitePreload(async () => {
  const { openPlanner } = await import("./planner-CP6KX1AL.js");
  return { openPlanner };
}, __vite__mapDeps([0, 1, 2]));
```

The build already knows everything the planner will need: its own chunk, the shared chunk and its stylesheet. `__vitePreload` adds a `<link rel="modulepreload">` (or `stylesheet`) for each of them at the same moment, and only then runs the `import()`. All three downloads start together. The same happens for chunks the entry needs straight away: their `modulepreload` links go into `index.html`.

<Quiz id="q-7-1">

A visitor clicks "Plan a journey" and then "Fares". How many times does their browser download `format-McRO9aU5.js`?

- [x] Once
  - Both lazy chunks import the same URL, and the browser keeps each module once per page. The second click finds it already loaded. That is the point of a shared chunk over two copies.
- [ ] Twice, once for each lazy chunk
  - That is what would happen if Rolldown copied `date-fns` into each chunk. It made one shared chunk instead.
- [ ] Never: it was already in the entry chunk
  - The entry does not use `date-fns`, so it is not there.

</Quiz>

## Choosing the chunks yourself

Rolldown's automatic splitting follows the imports: the entry, one chunk per `import()`, and shared chunks where they overlap. Sometimes you know something the imports do not, and the most common case is **how often things change**.

The office edits the timetable every week. `date-fns` changes a few times a year. If they are in the same chunk, every timetable edit gives the whole chunk a new hash, and every returning visitor downloads `date-fns` again.

Rolldown's `codeSplitting` option lets you put modules into named groups, each of which becomes a chunk:

```ts
export default defineConfig({
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [{ name: 'vendor', test: /node_modules/ }],
        },
      },
    },
  },
})
```

`test` is matched against each module's path. Everything installed from npm has `node_modules` in its path, so it all goes into `vendor-[hash].js`. Groups can also set `minSize`, `maxSize` and a `priority`, for when a module would match more than one; the [Rolldown documentation](https://rolldown.rs) has the details.

Two chunks are not always better than one: every chunk is a request, and a group can pull modules out of lazy chunks into one that loads earlier. Measure before and after.

::: compare If you used manualChunks
Rollup, and Vite before version 8, did this with `build.rollupOptions.output.manualChunks: { vendor: [...] }`. Rolldown accepts a `manualChunks` **function** for compatibility, but the object form has gone: in Vite 8 it fails the build with `manualChunks is not a function`. `codeSplitting.groups` is the replacement.
:::

## Exercise: The vendor coach

<Track ex="7.2" />

Put `date-fns` in a chunk called `vendor`, separate from the timetable. The third check builds the site twice, with a different timetable, and expects the vendor chunk to keep its name.

::: details Reference solutions (try first)
<<< @/../solutions/ch07/e01-planner-on-request/src/main.ts

<<< @/../solutions/ch07/e02-vendor-coach/vite.config.ts
:::

## Patch review: the travel tips

::: porter
Edie asked for a travel tip on the front page. The planner already has a list of tips, so rather than duplicate it, I export the list from `planner.ts` and import it into a small `tip.ts` module. No code is duplicated, the front page shows a different tip on each visit, and the build completes successfully.
:::

Wilf was checking the site on the station's old tablet, on the mobile signal at Gullwing Cove. He said the front page had become slow again. The planner chunk was gone from `dist/`.

Here is PORTER's `src/tip.ts`. One line is wrong.

<Review id="r-7" flaw="2" nudge="Where is PLANNER_TIPS defined, and what else is in that module?">

```ts:line-numbers
// A travel tip on the front page, different on each visit.
import { PLANNER_TIPS } from './planner'

export function showTip(el: Element): void {
  const tip = PLANNER_TIPS[Math.floor(Math.random() * PLANNER_TIPS.length)]
  el.textContent = `Tip: ${tip}`
}
```

<div class="verdict">

**Line 2 imports the whole planner statically, to get three sentences.**

A module is in exactly one chunk. `main.ts` loads the planner lazily, but `tip.ts`, which the front page loads straight away, imports it statically, so the planner has to be in the entry chunk after all, and `date-fns` with it. The lazy `import()` still runs; it just finds the module already loaded.

The build said so, in one line among the file sizes:

```text
[INEFFECTIVE_DYNAMIC_IMPORT] src/planner.ts is dynamically imported by src/main.ts
but also statically imported by src/tip.ts, dynamic import will not move module
into another chunk.
```

PORTER's instinct, not to duplicate the list, was right. The mistake was where the list lived. Move it into a module of its own, `tips.ts`, and have both `tip.ts` and `planner.ts` import it from there. Then importing the tips imports only the tips.

</div>
</Review>

```bash
npm run check 7.3
```

<Track ex="7.3" />

<Quiz id="q-7-2">

`planner.ts` has `export type Tip = string`, and `tip.ts` adds `import type { Tip } from './planner'`. Does that undo the split again?

- [ ] Yes: any import from the planner puts it in the entry chunk
  - Not an `import type`. Think about when types are removed.
- [x] No: type imports are removed before bundling, so there is nothing left to import
  - The transform strips `import type` (and imports used only as types) from each module before Rolldown sees the graph. Only imports that survive into JavaScript decide the chunks.
- [ ] Only if the type is used in a function signature
  - Wherever it is used, it is a type, and it is gone after the transform.

</Quiz>

## Logbook

::: logbook
<!-- #region logbook -->
- **Read the build output for `INEFFECTIVE_DYNAMIC_IMPORT`.** It means a lazy chunk has been merged back into an eager one by a static import somewhere.
- **Look at what a new import brings with it.** Importing one constant from a module imports the module, and the chunk it has to live in.
- **Things that change at different rates belong in different chunks.** A vendor chunk keeps its hash, and its place in visitors' caches, while the app around it changes.
- **`manualChunks` as an object is from before Vite 8.** It now fails the build; the replacement is `codeSplitting.groups`.
- **Lazy-load what most visitors do not use**, behind the click or route that needs it, and check the entry chunk's size after.
<!-- #endregion logbook -->
:::

Next: [Empty wagons](/part2/ch08-empty-wagons), where the build leaves out the code nothing uses, and PORTER persuades it to leave out something that was needed.
