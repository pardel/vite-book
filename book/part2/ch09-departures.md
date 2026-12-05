---
chapter: 9
---

# Departures

::: mission
The site is built. Now it has to leave the yard: onto a server, in front of passengers, and then be replaced, again and again, every time the office changes a fare. A good deployment is one where every visitor gets the new version promptly and nobody gets a broken one.

**You will learn:** what a static host does with `dist/`, why app routes need a fallback and how hosts provide one, how to cache a Vite build correctly, what happens to visitors in the middle of a deployment, and how to publish to GitHub Pages.

**You will catch:** a caching rule that makes sure nobody ever sees the next version.
:::

## A static host is a lookup table

`dist/` is a folder of files. To publish it, you need a **static host**: a server that answers each request by finding the file at that path and sending it.

```text
GET /                          →  dist/index.html
GET /assets/index-C9Mzsq62.js  →  dist/assets/index-C9Mzsq62.js
GET /timetable.pdf             →  dist/timetable.pdf
```

GitHub Pages, Netlify, Cloudflare Pages, an S3 bucket behind a CDN, or nginx on a machine in the signal box: they all do this. The differences are in the three decisions this chapter is about: what to do for a path that is not a file, how long browsers may keep each file, and where the site lives.

`vite preview` does the lookup too, which is why it is good for checking a build. It is not a production server: it makes different choices from your host, as you will see, and it is not built for traffic.

The repository's exercises come with `server.mjs`, a station web server in about sixty lines of Node.js, so that every decision is in code you can read and change. Run it from an exercise folder:

```bash
npx vite build
```

```bash
node server.mjs
```

## App routes are not files

The site has grown a small router (Chapter 7's planner is now a page): clicking "Journey planner" changes the URL to `/planner` with `history.pushState`, and the app draws the planner. No request reaches the server.

Then someone bookmarks `/planner`, or presses reload, or shares the link. Now the browser does ask the server for `/planner`. There is no `dist/planner`, so a plain lookup answers **404**.

The fix is a **fallback**: for a path that is not a file, answer with `index.html`, and let the app's router read the URL and draw the right page. The dev server and `vite preview` do this for you, because a Vite project is a single-page app unless you say otherwise (`appType: 'spa'`). Your host does not, unless you configure it:

| Host | Fallback |
|---|---|
| Netlify | A `public/_redirects` file with `/* /index.html 200` |
| Cloudflare Pages | Automatic, as long as the site has no `404.html` |
| nginx | `try_files $uri /index.html;` |
| GitHub Pages | No setting; but it serves `404.html` for any missing path (see below) |

Be careful what the fallback covers. If a missing **script** is answered with `index.html`, the browser receives HTML where it expected JavaScript, and reports a MIME type error that sends you looking in the wrong place. `vite preview` makes exactly that choice: it answers `/assets/missing.js` with `index.html` and a status of 200. A better rule is: paths that look like files (they have an extension) get a real 404.

<Quiz id="q-9-1">

A site works perfectly with `vite preview`, including reloading on `/planner`. On the real host, reloading on `/planner` gives a 404. What is the difference?

- [ ] The build is different for production hosts
  - The same `dist/` is served by both.
- [x] `vite preview` has a fallback to `index.html` built in, and the host has not been given one
  - Preview behaves like the dev server, which assumes a single-page app. The host only does lookups until it is told otherwise.
- [ ] The router needs `import.meta.env.PROD` to know it is in production
  - The router is fine: it never gets to run, because the server never sends the app.

</Quiz>

## Exercise: Deep links

```bash
npm run next
```

<Track ex="9.1" />

Give the station server a fallback for app routes, and keep real 404s for missing files. The check builds the site, starts your server, and makes real requests to it.

## Caching

Every response can carry a `Cache-Control` header, which tells the browser (and any CDN in between) how long it may reuse its copy without asking again. A Vite build splits neatly into two kinds of file.

- **Hashed files**, everything in `dist/assets/`. Their names change whenever their contents do (Chapter 6), so a given name means the same bytes forever. They can be cached for a year, and marked `immutable` so that the browser does not even check:

  ```text
  Cache-Control: public, max-age=31536000, immutable
  ```

- **Everything else**: `index.html`, and anything copied from `public/`. Their names never change, so the only way a visitor finds out about a new version is by asking. They should be revalidated on every use:

  ```text
  Cache-Control: no-cache
  ```

  `no-cache` does not mean "do not store". It means "check with the server before using the stored copy". With an `ETag`, the check is a tiny request answered with `304 Not Modified` when nothing has changed.

`index.html` is the important one. It is the only file that knows the names of this week's hashed files. As long as the browser asks for it each time, every deployment reaches every visitor on their next page load, and the hashed files, cached for a year, cost nothing.

## In the middle of a deployment

One case remains. A visitor loaded the site at 9:58. At 10:00 you deploy a new version, and the host deletes the old files. At 10:03 the visitor clicks "Plan a journey", and their page, still the 9:58 version, asks for the 9:58 planner chunk. It is gone.

Two defences:

- **Keep old hashed files for a while** after a deployment. Some hosts can do this for you (look for "skew protection"); if yours replaces the whole folder, upload the new files alongside the old ones and delete the old ones days later.
- **Handle the failure.** When a lazy chunk fails to load, Vite dispatches a `vite:preloadError` event on `window`. Reloading the page fetches the new `index.html`, which knows the new names:

  ```ts
  window.addEventListener('vite:preloadError', () => {
    window.location.reload()
  })
  ```

<Quiz id="q-9-2">

Why does the reload in `vite:preloadError` fix the problem?

- [ ] It clears the browser's cache
  - A reload does not clear the cache. It does not need to.
- [x] It fetches `index.html` again, which, with `no-cache`, is the new version, pointing at the new chunk names
  - The old page asked for an old name. The new page asks for new names, which exist. This only works because `index.html` is revalidated: with a long cache on it, the reload would bring back the old page.
- [ ] Vite retries the request with the new hash
  - The old page does not know the new hash. Only the new `index.html` does.

</Quiz>

## GitHub Pages

GitHub Pages publishes a site from a repository, and this book is published that way. Two things are specific to it.

**The path.** A project's site is at `https://<owner>.github.io/<repository>/`, so `base` must be `'/<repository>/'` (Chapter 3). Links within the app must then start from `import.meta.env.BASE_URL`, or be relative.

**The fallback.** Pages has no fallback setting. It does serve `404.html`, from the top of the site, for any path it has no file for. Copying `index.html` to `404.html` after the build makes the app its own 404 page, and the router takes it from there. The response status is still 404, which search engines notice, but visitors do not.

Publishing is a workflow that builds the site and hands `dist/` to Pages:

```yaml
- run: npm ci
- run: npx vite build
- run: cp dist/index.html dist/404.html
- uses: actions/upload-pages-artifact@v5
  with:
    path: dist
```

followed by a job that runs `actions/deploy-pages`. In the repository's settings, under Pages, set the source to **GitHub Actions**.

## Exercise: GitHub Pages

<Track ex="9.2" />

The trust's repository is `northern-heights-trust/northern-heights`. Set the base, and finish the workflow in the exercise's `.github/workflows/pages.yml`. (GitHub only runs workflows from a repository's top-level `.github` folder, so this one is safe to edit.)

::: details Reference solutions (try first)
<<< @/../solutions/ch09/e01-deep-links/server.mjs{js}

<<< @/../solutions/ch09/e02-github-pages/.github/workflows/pages.yml{yaml}
:::

## Patch review: the cache

::: porter
The site's performance scores were poor on repeat visits, so I have set a one-year immutable cache on every response. This is safe because Vite fingerprints the files it builds, so a cached copy can never be out of date. Repeat visits now make no requests at all.
:::

PORTER was right about the repeat visits. The office corrected a fare on Tuesday, and Edie checked the site on her phone on Wednesday. Then on Thursday. Then she phoned Wilf, who was looking at the same old fare.

Here is the `cacheControlFor` function from PORTER's `server.mjs`. One line is wrong.

<Review id="r-9" flaw="5" nudge="Which files in dist/ have a hash in their name, and which do not?">

```js:line-numbers
/** The Cache-Control header for a request path. */
export function cacheControlFor(path) {
  // Cache everything for a year: Vite fingerprints every file it builds,
  // so a cached copy can never be out of date.
  return 'public, max-age=31536000, immutable'
}
```

<div class="verdict">

**Line 5 caches `index.html` for a year.**

The comment is true of the files in `dist/assets/`, and only of them. `index.html` has no hash in its name, and it cannot have one: it is the file a visitor asks for by name, at `/`. It is also the only file that knows which hashed files make up the current version. Cached as `immutable` for a year, it is never asked for again, so every visitor who has been once keeps the version they first saw. Nothing on the server can reach them: there is no way to recall a response that said "this will never change".

The same goes for `timetable.pdf`, from `public/`, which keeps its name on purpose so that the posters can point at it (Chapter 3), and is corrected whenever the timetable is.

Cache by kind of file:

```js
export function cacheControlFor(path) {
  if (path.startsWith('/assets/')) return 'public, max-age=31536000, immutable'
  return 'no-cache'
}
```

Fixing the server does not fix the phones that already have the year-long copy. Those visitors will see the old site until their cache is cleared or the year is up, which is why this mistake is worth catching in review rather than in production.

</div>
</Review>

```bash
npm run check 9.3
```

<Track ex="9.3" />

## Logbook

::: logbook
<!-- #region logbook -->
- **Only hashed files may be cached as `immutable`.** `index.html` and everything from `public/` must be revalidated (`no-cache`). A year-long cache on `index.html` cannot be undone.
- **App routes need a fallback to `index.html` on the host**, not just in `vite preview`. Missing files should still be 404s.
- **`vite preview` is not a model of your host.** Check routing and headers against the real thing, or a server that behaves like it.
- **Deployments break pages that are already open.** Keep old hashed files for a while, and handle `vite:preloadError`.
- **On GitHub Pages: `base: '/<repository>/'`, `404.html` as the fallback, and the Pages source set to GitHub Actions.**
<!-- #endregion logbook -->
:::

Next: [Audit 1: the station website](/part2/ch10-audit-station-website), where PORTER hands over a whole site, and you have to find what is wrong with it without being told where to look.
