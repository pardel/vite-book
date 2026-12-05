---
chapter: 27
---

# Many gauges

::: mission
Railways that meet are not always built to the same gauge, and a wagon made for one cannot run on the other. The railway's code now runs on three gauges: in the browser, on the station server, and, from next month, as an edge function that the hosting company runs close to each passenger. Some code runs on all three. Some must never leave the server.

**You will learn:** what Vite means by an **environment**, how each one gets its own configuration and its own build, how a plugin gives different code to different environments, and what a module runner is.

**You will catch:** a module that belongs on the server, imported by the browser, and taking the staff discount codes with it.
:::

## Environments

Chapter 26 configured two builds under `environments`: `client` and `ssr`. That word is the centre of how Vite 6 and later are organised. An **environment** is one place the code will run, with everything that depends on where:

- how imports are **resolved** (the browser's version of a package, or Node's);
- which packages are **bundled** and which are left to `node_modules`;
- what **`define`** replaces;
- where the **build** goes, and from which entry;
- in the dev server, its own **module graph**, and its own way of **running** modules.

Every project has a `client` environment. A server-rendered project has `ssr` too. You can add your own, with any name:

```ts
environments: {
  client: { … },
  ssr: { … },
  edge: { … },
}
```

Options at the top level of the config (`define`, `resolve`, `build`) apply to every environment. Options under an environment's name apply to it alone, and win.

Each environment has a **consumer**: `'client'` if its code runs in a browser, `'server'` if it runs anywhere else. Vite uses it to choose defaults, such as which `package.json` conditions to resolve with and whether to leave packages external. Plugins use it to decide what to do.

## Plugins see the environment

Hooks such as `resolveId`, `load` and `transform` are called once for each environment that needs the module, and `this.environment` says which one is asking:

```ts
load: {
  filter: { id: /^\0virtual:feed$/ },
  handler() {
    if (this.environment.config.consumer === 'server') {
      return `export async function departures(code) { /* read the feed */ }`
    }
    return `export async function departures(code) { /* fetch /api */ }`
  },
},
```

The same import, `import { departures } from 'virtual:feed'`, now means different code in different places. The page and the server share everything else.

Two more tools for environment-aware plugins:

- **`applyToEnvironment(environment)`** on the plugin object: return `false` and the plugin is left out of that environment altogether.
- **`this.environment.name`**: `'client'`, `'ssr'`, `'edge'`, when the decision is about one environment rather than a kind.

Check `consumer` rather than the name when you can: a project may have several server environments, and the plugin should work in all of them.

## Exercise: One module, two answers

```bash
npm run next
```

<Track ex="27.1" />

Write the `load` hook in `plugins/feed.ts`. On the server, `departures(code)` reads the feed's file; in the browser, it fetches `/api/departures/<CODE>`. The check imports `virtual:feed` in both environments of a dev server, and builds the client.

## Module runners

In the browser, the dev server runs modules by sending them: the browser imports `/src/main.ts`, and the dev server transforms it on request. On the server there is no browser to do the importing, so each server environment has a **module runner**: something that asks the environment for transformed modules and runs them, in a particular runtime.

```ts
const { render } = await server.environments.ssr.runner.import('/src/entry-server.ts')
```

That is what `ssrLoadModule` uses underneath. The `ssr` environment's runner runs modules in the same Node process as Vite. A runner can also live somewhere else: in a worker thread, or in another runtime entirely. Cloudflare's Vite plugin, for example, adds an environment whose runner is inside `workerd`, the runtime that runs Cloudflare Workers, so that `npm run dev` runs the edge code in the real edge runtime, not in Node pretending to be one.

That is the problem environments were added to solve. Before them, Vite knew two places, "the browser" and "SSR", and every framework that ran code anywhere else had to work around it.

## Exercise: An edge gauge

<Track ex="27.2" />

An edge function is not Node. There is no `node_modules` beside it: it is one file, uploaded on its own, that must contain every line it needs. Add an `edge` environment to `vite.config.ts` that builds `src/entry-edge.ts` into `dist/edge`, bundles every package, and tells the page which server drew it. The check runs `vite build`, calls the edge function with a `Request`, and makes sure the station server's build has not changed.

::: details Reference solutions (try first)
<<< @/../solutions/ch27/e01-one-module-two-answers/plugins/feed.ts

<<< @/../solutions/ch27/e02-edge-gauge/vite.config.ts
:::

<Quiz id="q-27-1">

A plugin replaces `__FEED_KEY__` with the feed key, using `this.environment.config.consumer === 'server'` to decide whether to. It works in the dev server. Where else must you check that the key does not reach the browser?

- [ ] Nowhere: the plugin only replaces it on the server
  - The plugin's own logic says so. What it does is decided by the code, and the dev server is only one of the places it runs.
- [x] In the client build's output, by searching it for the key
  - The dev server and the build call the plugin from different places, and a mistake in one (a missing `filter`, a hook that only runs in one of them) is invisible in the other. What leaves the building is decided by `dist/`, so search it.
- [ ] In the ssr environment's module graph
  - That is where the key is meant to be.

</Quiz>

## Patch review: the fare table

::: porter
The tickets page now reads its fares from `fares.server.ts`, the same module the station server uses. The page and the ticket office can never disagree about a price. It works in the dev server and the build completes.
:::

Two things happened in the first week. On the tickets page, the fare table was empty, and the browser's console said:

```text
Module "node:fs" has been externalized for browser compatibility.
Cannot access "node:fs.readFileSync" in client code.
TypeError: … is not a function
```

And a volunteer found that two of the staff discount codes had been posted on a forum for rail enthusiasts, with the note "found in the Northern Heights Line's JavaScript".

Here are PORTER's two files. One line is wrong.

<Review id="r-27" flaw="1" nudge="Which environment does main.ts belong to, and what does importing a module bring with it?">

```ts:line-numbers
import { fareTable } from './fares.server'

// The fares come straight from the server's own module, so the page and
// the ticket office can never disagree.
const table = document.querySelector<HTMLTableElement>('#fares')!
for (const [journey, fare] of Object.entries(fareTable())) {
  table.insertAdjacentHTML('beforeend', `<tr><td>${journey}</td><td>£${fare.single.toFixed(2)}</td><td>£${fare.return.toFixed(2)}</td></tr>`)
}
```

```ts
// src/fares.server.ts
// The fare table, for the station server. Server only: it reads the
// ticket office's files, and it holds the staff discount codes, which
// are never shown to the public.
import { readFileSync } from 'node:fs'

export const STAFF_CODES = ['LARK-STAFF-7731', 'LARK-VOLUNTEER-2208']

export function fareTable(): Record<string, Fare> {
  return JSON.parse(readFileSync('fares.json', 'utf8'))
}
```

<div class="verdict">

**Line 1 imports a server module into the browser.** `main.ts` is the client environment's entry, so everything it imports is built for the browser and sent to every visitor. Importing one function brings the module, and the module brings the rest:

- **`node:fs`** has no browser version. Vite replaces it with an empty stand-in, and says so in the build: `Module "node:fs" has been externalized for browser compatibility, imported by "src/fares.server.ts"`. That warning was the whole story, in one line. At run time, `readFileSync` is `undefined`, and the page fails.
- **`STAFF_CODES`** is a top-level constant in the module. `priceFor` uses it, so it is in the bundle, as text. The comment at the top of `fares.server.ts` says they are never shown to the public.

The `.server.ts` name was a promise, and nothing enforced it.

The page needs the fares, not the module. The station server already has an `/api/fares` route that runs `fares.server.ts` in the `ssr` environment, so the page asks for them:

```ts
import type { Fare } from './fares.server'

const fares: Record<string, Fare> = await (await fetch('/api/fares')).json()
```

`import type` is allowed: it is removed with the rest of the types, and nothing from the module reaches the browser.

Then make the name mean something. A plugin that fails the client build when a `.server.ts` module is imported turns the next mistake like this into an error with a file name, rather than a forum post:

```ts
export function serverOnly(): Plugin {
  return {
    name: 'northern-heights:server-only',
    applyToEnvironment: (environment) => environment.config.consumer === 'client',
    enforce: 'pre',
    resolveId: {
      filter: { id: /\.server(\.[cm]?[jt]s)?$/ },
      handler(source, importer) {
        this.error(`${source} is server-only, and cannot be imported by browser code (${importer})`)
      },
    },
  }
}
```

`enforce: 'pre'` matters. Without it, Vite's own resolver answers `./fares.server` first, because it is a file it can find, and the plugin's `resolveId` is never asked. That is Chapter 19's rule, in a new place.

And the codes have been published. They must be changed.

</div>
</Review>

```bash
npm run check 27.3
```

<Track ex="27.3" />

Fix `main.ts`, and write `plugins/server-only.ts`. The check builds the site, and then a copy with a browser module that imports `./fares.server`, which must fail with a message that names it.

::: details Reference solution (try first)
<<< @/../solutions/ch27/e03-porter-fares/src/main.ts

<<< @/../solutions/ch27/e03-porter-fares/plugins/server-only.ts
:::

## Logbook

::: logbook
<!-- #region logbook -->
- **An environment is one place the code runs**, with its own resolution, bundling, `define`, build and module graph.
- **Top-level options apply to every environment; options under `environments.<name>` apply to one.**
- **In a plugin, `this.environment.config.consumer` says whether the code is for a browser.** `applyToEnvironment` leaves a plugin out of an environment entirely.
- **A module runner runs a server environment's modules**: `server.environments.ssr.runner.import(url)`.
- **Importing one function from a module brings the whole module, and its imports.** Search the client build for what must not be there.
- **"Module has been externalized for browser compatibility" means server code is in the browser's build.** Treat it as an error.
- **Make a naming convention enforce itself**, with a plugin, before it is relied on.
<!-- #endregion logbook -->
:::

Next: [The volunteers' handbook](/part6/ch28-volunteers-handbook), where the railway's volunteers get a handbook built with VitePress, the same tool as this book, and PORTER's rota page never changes.
