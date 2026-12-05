---
chapter: 2
---

# Coupling

::: mission
The platform clocks need formatting, the website needs a page of notices that the office can add to without asking you, and the office's data file has some things in it that should never leave the office.

**You will learn:** how the browser loads ES modules, what Vite does with imports from `node_modules`, why it pre-bundles them, how aliases work, and what Vite can import besides JavaScript.

**You will catch:** a habit from Node.js that builds perfectly and stops the page in the dev server.
:::

## The browser can load modules

Every modern browser understands `import` and `export`. When it runs a module, it reads the `import` statements first, fetches those modules, reads their imports, and so on, until it has the whole graph. Then it runs them, dependencies first.

That only works because `import` is **static**. An `import` statement must be at the top level of a module, and the path must be a plain string. The browser, or a bundler, can read the whole graph without running any of your code.

Node.js had modules long before browsers did. Its original system, **CommonJS**, works differently:

```js
const stations = require('./stations.json')
module.exports = { stations }
```

`require` is an ordinary function, called while the code runs. It can be called anywhere, with any string, at any time. Browsers have never implemented it, and they never will: they standardised on `import`.

::: compare If you have used webpack or Node.js
webpack accepts `require` and `import` in the same file, because it bundles everything before the browser sees it. Node.js still runs CommonJS alongside ES modules. Vite's dev server is different: it sends your source to the browser almost as written, so your own code must use `import`. Packages you install are another matter, as the next section explains.
:::

## Bare imports

The platform clock in exercise 2.1 uses a date library:

```ts
import { format } from 'date-fns'
```

`'date-fns'` is a **bare import**: it is not a path or a URL, just a package name. A browser has no idea what it means. There is no `node_modules` on the web.

So the dev server rewrites it. This is what the browser receives for that line:

```js
import { format } from "/@fs/home/user/vite-book/node_modules/.vite/deps/date-fns.js?v=95e8270d";
```

The import now points at a URL the dev server can answer: a file in `node_modules/.vite/deps/`, with a version query on the end. (In this repository the URL starts with `/@fs/`, because `node_modules` is in the repository root, above the exercise's project root, and `/@fs/` is how the dev server serves a file outside the root. In an ordinary project it is just `/node_modules/.vite/deps/date-fns.js?v=…`.)

That file is not part of `date-fns` as published. Vite made it.

## Pre-bundling

When the dev server starts, it scans your source for bare imports and **pre-bundles** each dependency it finds into a single ES module, using Rolldown. There are two reasons.

1. **Not every package is an ES module.** Plenty of packages on npm are still CommonJS. The browser cannot run them, so Vite converts them once, up front.
2. **Some packages are hundreds of modules.** `date-fns` is ES modules already, but its top-level folder alone has 252 of them, and they import each other. Without pre-bundling, `import { format } from 'date-fns'` would make the browser fetch every file in that graph, one request each. Pre-bundled, it is one request.

The result is cached in `node_modules/.vite/`, so the next start is instant. The cache is thrown away when your lockfile, the relevant parts of your Vite config, or `NODE_ENV` change. The browser caches the files too, as `immutable`, which is why the `?v=` query is there: a new version of the cache gets a new URL.

Pre-bundling only happens in the dev server. `vite build` bundles your dependencies along with your own code in one go, so it has no need for it.

<Quiz id="q-2-1">

You are chasing a bug inside `date-fns`, so you add a `console.log` to a file in `node_modules/date-fns/` and reload the page. Nothing is logged. Why?

- [ ] The dev server ignores everything in `node_modules`
  - It does not ignore it: it reads it once, to pre-bundle it.
- [x] The page is running the pre-bundled copy in `node_modules/.vite/deps/`, which was made before your edit
  - Editing a dependency does not invalidate the pre-bundle, and the browser has cached the old copy as immutable. Restart with `vite --force` to rebuild the pre-bundle, and disable the cache in the Network tab while you debug.
- [ ] You need to run `npm install` again
  - Reinstalling would overwrite your edit, and the stale pre-bundle would still be served until the lockfile changed.

</Quiz>

## Aliases

Relative paths get long in a growing project: `../../../stations/codes`. An **alias** gives a folder a short name:

```ts
import { resolve } from 'node:path'
import { defineConfig } from 'vite'

export default defineConfig({
  resolve: {
    alias: {
      '@stations': resolve(import.meta.dirname, 'src/stations'),
    },
  },
})
```

Now `import { stationName } from '@stations/codes'` works from any file, in the dev server and in the build. The value must be an **absolute** path: a relative one is substituted as written and then resolved from whichever file did the importing, which is rarely what you meant.

Your editor needs to know about the alias too, or it will underline the import. TypeScript reads aliases from `compilerOptions.paths` in `tsconfig.json`. To keep a single list, you can declare the paths in `tsconfig.json` and set `resolve.tsconfigPaths: true`, and Vite will read them from there.

## JSON is a module

Vite can import more than JavaScript. A JSON file becomes a module. This is what the dev server sends for a small JSON file:

```js
export const name = "Northern Heights Line";
export const opened = 1867;
export const staff = {"wilf":"07700 900123"};
export default {
  name,
  opened,
  staff
};
```

Every top-level field is a **named export**, and the whole object is the **default export**. That difference matters in a build.

<Quiz id="q-2-2">

A page does `import line from './line.json'` and only ever reads `line.name`. What ends up in the production bundle?

- [ ] Only `name`, because the bundler can see that nothing else is used
  - Seeing that would mean following every use of the object through the program, including code that reads properties by computed names. The bundler does not try.
- [x] The whole object, every field
  - The default export is one object, and the bundler keeps objects whole. With `import { name } from './line.json'`, it can see that the other exports are unused and leave them out.
- [ ] Nothing, because JSON is fetched at run time
  - JSON is bundled into the JavaScript, like any other module. That is why it needs no extra request.

</Quiz>

Leaving unused code out of a build is called **tree-shaking**, and Part 2 has a whole chapter on it. For now, the lesson is about privacy as much as size. Whatever you import into browser code is published to everyone who loads the page. Exercise 2.3 has a data file with phone numbers in it.

## Importing many files at once

The notices page should show every Markdown file in `src/notices/`, including ones the office adds next month. Browser code cannot list a folder: it has no file system. But Vite can, while it transforms your code.

```ts
const files = import.meta.glob('./notices/*.md')
```

`import.meta.glob` looks like a function call, but it never runs. Vite finds it during the transform and replaces it with code that imports each matching file:

```js
const files = {
  './notices/2027-01-18-volunteers-wanted.md': () => import('./notices/2027-01-18-volunteers-wanted.md'),
  './notices/2027-02-02-engineering-works.md': () => import('./notices/2027-02-02-engineering-works.md'),
  // …one entry per file
}
```

By default each value is a function that loads its file **lazily**, when called, and returns a promise; a build puts each file in a separate chunk. Options change that:

| Option | Effect |
|---|---|
| `eager: true` | Import every file up front, with ordinary `import` statements. The values are the modules, not functions. |
| `query: '?raw'` | Import each file's text as a string, instead of as a module. |
| `import: 'default'` | Take each module's default export, instead of the whole module object. |

Because the call is replaced before your code runs, the pattern must be written out in full, as a string literal. Vite cannot know what a variable will hold.

<Quiz id="q-2-3">

PORTER writes ``import.meta.glob(`./notices/${year}/*.md`)``, so that each year's notices are in their own folder. What does Vite 8 do?

- [ ] It loads the notices for whatever `year` is when the code runs
  - The glob is expanded once, during the transform, before any of your code has run. `year` has no value yet.
- [ ] It stops the build with an error about the pattern
  - That would be kinder. Try it: the build succeeds without a warning.
- [x] It replaces the call with an empty object, without a word
  - A pattern Vite cannot read at transform time matches nothing. The page shows no notices, and nothing tells you why. Write each pattern out in full, or glob them all and filter by year in your code.

</Quiz>

## Exercises

```bash
npm run next
```

<Track ex="2.1" />
<Track ex="2.2" />
<Track ex="2.3" />

With 2.1 open in the dev server (`npm run yard 2.1`), look at the Network tab: one request for `date-fns`, however many files it is made of.

::: details Reference solutions (try first)
<<< @/../solutions/ch02/e01-station-codes/vite.config.ts

<<< @/../solutions/ch02/e02-notices/src/notices.ts

<<< @/../solutions/ch02/e03-one-field/src/main.ts
:::

## Patch review: the station list

::: porter
I have added a page listing every station on the line. I load the station list synchronously, so that it is ready before the first render. The production build succeeds and the list is correct. I have tested it thoroughly.
:::

Wilf wanted to check the mileages, so he opened the page in the dev server. It was empty. The browser console said `Uncaught ReferenceError: require is not defined`.

Here is PORTER's `src/main.ts`. One line is wrong.

<Review id="r-2" flaw="10" nudge="Which of these lines would a browser not understand?">

```ts:line-numbers
import { formatMiles } from './format'

interface Station {
  code: string
  name: string
  miles: number
}

// Load the station list synchronously, so it is ready before the first render.
const stations: Station[] = require('./stations.json')

const list = document.querySelector('#stations')!
list.innerHTML = stations
  .map((s) => `<li><strong>${s.name}</strong> (${s.code}), ${formatMiles(s.miles)}</li>`)
  .join('')
```

<div class="verdict">

**Line 10 uses CommonJS in browser code.**

PORTER tested the build, and the build is fine: Rolldown understands `require`, finds `./stations.json`, and bundles it like any other module. The dev server does no bundling. It strips the types and sends the rest to the browser, `require` and all, and browsers have no `require` function. The page stops at line 10.

This is the mirror image of Chapter 1: there, the dev server worked and the build did not. Neither pipeline is the "real" one. Code has to work in both.

The reason given in the comment is also mistaken. A static `import` is just as "ready before the first render": the browser loads and runs every imported module before the module that imports it. The fix is an import, and the annotation can go, because Vite's JSON import is typed from the file:

```ts
import stations from './stations.json'
```

</div>
</Review>

```bash
npm run check 2.4
```

<Track ex="2.4" />

<Quiz id="q-2-4">

A package you install from npm is published only as CommonJS: its code is full of `require` and `module.exports`. Can you import it in the dev server?

- [x] Yes: Vite converts it to an ES module when it pre-bundles it
  - That is the first job of pre-bundling. The rule is that **your** source must be ES modules, because the dev server sends it to the browser nearly as written. Dependencies are converted for you.
- [ ] No: the same problem as PORTER's patch, inside the package
  - The dev server treats dependencies and your own code differently. Dependencies are bundled with Rolldown first, and Rolldown understands CommonJS.
- [ ] Only in the build, not in the dev server
  - The build bundles it too, so it works in both.

</Quiz>

## Logbook

::: logbook
<!-- #region logbook -->
- **`require`, `module.exports` and `__dirname` do not belong in browser code.** They may build and still fail in the dev server, and the reverse.
- **Every value you import into the browser is published.** A default import of a JSON file brings the whole file; named imports bring only the fields you name.
- **Aliases point at absolute paths**, and the editor's `paths` should agree with Vite's (`resolve.tsconfigPaths` keeps one list).
- **Glob patterns must be string literals.** A pattern built from a variable matches nothing, silently.
- **A change to a dependency that does not show up** is the pre-bundle cache: `vite --force`.
- **"Synchronous" is not a reason to avoid `import`.** Static imports are loaded before the importing module runs.
<!-- #endregion logbook -->
:::

Next: [Luggage](/part1/ch03-luggage), where the website gets its stylesheets and pictures, and PORTER finds a path that only exists on its own machine.
