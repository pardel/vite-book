---
chapter: 18
---

# Working in the yard

::: mission
The departure board fetches its data from the station server's `/api`, which does not exist in the dev server. Tomasz has been testing the board against the live feed, on the live railway, from his laptop. The last chapter's hooks change modules. This chapter's hooks change the **dev server**: what it answers, what HTML it sends, and what happens when a file is saved.

**You will learn:** how `configureServer` adds your own middleware to the dev server, how `transformIndexHtml` changes every page, how `apply` keeps a plugin to the dev server or the build, and how `hotUpdate` decides what a save does.

**You will catch:** a middleware that answers its own requests and leaves every other request waiting for ever.
:::

## The dev server is a stack of middleware

Vite's dev server is a Node HTTP server, and each request passes down a stack of **middleware**: functions that each look at the request and either answer it or pass it on. Vite's own middleware serves your modules, transforms them, serves `public/`, and, for anything it does not recognise, answers with `index.html`, so that the app's own routes work.

That last one is why the departure board fails quietly in the dev server. `/api/departures/FPK` is not a module, so Vite answers with the page:

```text
GET /api/departures/FPK  →  200, text/html, <!doctype html>…
```

and `await response.json()` throws, because a page is not JSON.

`configureServer` lets a plugin add middleware of its own:

```ts
export function feedStub(fixtures: string): Plugin {
  return {
    name: 'northern-heights:feed-stub',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/api/departures', (req, res, next) => {
        const code = (req.url ?? '').slice(1)      // "/FPK" → "FPK"
        // … answer with res.end(…), or:
        next()
      })
    },
  }
}
```

- **`server.middlewares`** is a [Connect](https://github.com/senchalabs/connect) app. `use(path, fn)` runs `fn` only for URLs under that path, and gives it `req.url` with the path taken off.
- **Each middleware must do one of two things:** answer, with `res.end(…)`, or call `next()` to pass the request on. A middleware that does neither leaves the request open, and the browser waits.
- Middleware added in `configureServer` runs **before** Vite's own. To run after them, return a function from `configureServer` and add the middleware inside it.
- **`apply: 'serve'`** keeps the plugin out of `vite build`. In production, the station server answers `/api`. `apply: 'build'` does the opposite.

The `server` object is the dev server itself. Plugins also use it to watch extra files, read the resolved config, and reach the module graph.

## Exercise: A feed in the yard

```bash
npm run next
```

<Track ex="18.1" />

Write the stand-in for the feed. The check starts the dev server on a real port and requests a station with a fixture, a station without one, and two ordinary files, then makes sure the plugin is not part of the build.

## Changing every page

`transformIndexHtml` receives the HTML of each page, in the dev server and in the build, and can change it. The tidy way is to return **tag descriptors**, and let Vite write them into the page:

```ts
transformIndexHtml() {
  return [
    { tag: 'meta', attrs: { name: 'northern-heights:edition', content: '2027.1' }, injectTo: 'head' },
    { tag: 'link', attrs: { rel: 'preconnect', href: 'https://feed.northern-heights.example' }, injectTo: 'head' },
  ]
}
```

`injectTo` can be `'head'`, `'head-prepend'`, `'body'` or `'body-prepend'`. The hook can also return a whole new HTML string, which is easier to get wrong: a regular expression over HTML tends to work on the page it was written for.

In the build, the hook runs on each HTML entry, and the result is what lands in `dist/`. In the dev server it runs on every request for a page. Both go through the same plugin, so a tag added here is in both places.

## Exercise: Stamping the page

<Track ex="18.2" />

The check looks for both tags in the `<head>`, once each, in the page the dev server sends and in the page the build writes.

::: details Reference solutions (try first)
<<< @/../solutions/ch18/e01-feed-in-the-yard/plugins/feed-stub.ts

<<< @/../solutions/ch18/e02-stamping-the-page/plugins/edition.ts
:::

## When a file is saved

Chapter 4 showed what Vite does when you save a module: it finds the modules that import it, looks for one that accepts the update, and reloads the page if none does. Edit `FPK.csv` in Chapter 17's project and the page reloads, because nothing on the timetable page accepts updates.

A plugin can step in with **`hotUpdate`**. It is called with the file that changed, the type of change (`'update'`, `'create'` or `'delete'`), and the modules Vite thinks are affected. It is called once for each environment: the browser's (`client`) and the server's (`ssr`). It can return a different list of modules to update, or an empty list to say "nothing more to do":

```ts
hotUpdate({ file, type }) {
  if (this.environment.name !== 'client' || !file.endsWith('.csv')) return
  this.environment.hot.send({ type: 'custom', event: 'northern-heights:timetable', data: { file } })
  return []
}
```

```ts
// in the page
if (import.meta.hot) {
  import.meta.hot.on('northern-heights:timetable', ({ file }) => { /* fetch it again, redraw */ })
}
```

With that, saving a timetable sends one custom message, and the page decides what to do. Without it, the dev server sent `full-reload`.

Virtual modules need this most. Add `HGT.csv` to the timetables folder while the dev server is running, and `hotUpdate` is called with type `'create'` and **no modules**: nothing has imported the new file yet. Nothing else happens either. `virtual:stations` was generated when the page first asked for it, and it still lists three stations. A plugin that builds a module from a folder should watch that folder, and in `hotUpdate`, on `'create'` or `'delete'`, invalidate its virtual module and reload the page.

## Patch review: the yard that stopped answering

::: porter
I have added a stand-in for the feed to the dev server, so that nobody needs to test against the live railway. It answers `/api/departures/FPK` with the fixture, and a 404 for stations without one. I checked both with `curl`. Requests that are not for the feed are ignored with an early `return`, so the middleware costs nothing for the rest of the site.
:::

On Monday morning, everyone who pulled PORTER's change ran `npm run dev`, opened the page, and saw a blank tab with a spinner that never stopped. Tomasz restarted his laptop twice before anyone looked at the network panel.

Here is PORTER's plugin. One line is wrong.

<Review id="r-18" flaw="12" nudge="What happens to a request for /src/main.ts when it reaches this middleware?">

```ts:line-numbers
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Plugin } from 'vite'

/** A stand-in for the station server's feed, in the dev server only. */
export function feedStub(fixtures: string): Plugin {
  return {
    name: 'northern-heights:feed-stub',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url?.startsWith('/api/departures/')) return
        const code = req.url.slice('/api/departures/'.length).split('?')[0]
        const file = join(fixtures, `${code}.json`)
        res.setHeader('Content-Type', 'application/json')
        if (!existsSync(file)) {
          res.statusCode = 404
          res.end(JSON.stringify({ error: `No such station: ${code}` }))
          return
        }
        res.end(readFileSync(file))
      })
    },
  }
}
```

<div class="verdict">

**Line 12 returns without answering and without calling `next()`.** For every request that is not for the feed (the page, every module, Vite's client, every image), the middleware stops the request where it is. Nothing else in the stack ever sees it, and nothing ever answers it. The browser waits, and so do `curl` and `fetch`:

```text
GET /               → no answer
GET /src/main.ts    → no answer
GET /api/departures/FPK → 200, application/json
```

PORTER tested the two URLs the middleware handles, and both work. The bug is in the requests it does not handle, which is all the others. A middleware is not a function that returns a value. It is a link in a chain, and an early `return` breaks the chain.

```ts
if (!req.url?.startsWith('/api/departures/')) return next()
```

Better still, mount the middleware at its path, `server.middlewares.use('/api/departures', …)`, so that Connect only calls it for the requests it is for. Then there is no early `return` to get wrong.

</div>
</Review>

```bash
npm run check 18.3
```

<Track ex="18.3" />

The check asks for the page, a module and Vite's client, and gives each two seconds to answer.

## Logbook

::: logbook
<!-- #region logbook -->
- **Every middleware either answers (`res.end`) or calls `next()`.** Look at every early `return` in one.
- **Mount middleware at its path:** `server.middlewares.use('/api/departures', fn)`.
- **Without a stand-in, the dev server answers unknown URLs with `index.html`**, so `response.json()` fails with a parse error, not a 404.
- **`apply: 'serve'` keeps a dev-only plugin out of the build**, and `apply: 'build'` the reverse.
- **Add tags to pages with tag descriptors from `transformIndexHtml`**, not with string replacement.
- **`hotUpdate` runs once per environment.** Check `this.environment.name`.
- **A virtual module built from a folder goes stale when a file is added.** Invalidate it in `hotUpdate` on `'create'` and `'delete'`.
<!-- #endregion logbook -->
:::

Next: [Fast engines](/part4/ch19-fast-engines), where the railway's plugins slow the build down, and PORTER's hook reads three hundred modules to change two.
