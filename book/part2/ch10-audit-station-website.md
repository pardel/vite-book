---
chapter: 10
---

# Audit 1: the station website

::: mission
No new material today. PORTER has finished the station website: front page, journey planner, notices, tickets, the departure board, and the server that will host it. The site goes live on Saturday, and Edie wants a second signature on it before then. This is the job the course has been preparing you for.

**You will do:** a full review of a Vite project, the way you would review a real pull request, from its configuration to the headers its server sends.

**You will find:** six flaws. Each is a mistake you have already caught once, in Parts 1 and 2. Nobody will tell you which file to look in.
:::

::: porter
The station website is complete: four pages, a departure board, and a server to host them. It builds without errors, in under a second, and the front page's script is under 5 kB. I have reviewed every file myself. The site follows current best practice throughout, including fingerprinted assets, a vendor chunk, hidden source maps and long-term caching. It is ready to go live.
:::

## How to audit

Opening files in the order the editor lists them, and hoping something jumps out, is the slowest method and finds the least. Work in passes, each with one question.

**Pass 1. What is it for?** Read the comments in every file, `.env` included, and nothing else. You are collecting promises. Write down the specific ones: "loaded only when someone opens it", "private: do not share", "public fares endpoint", "importing this module defines the element", "everything else is fingerprinted".

**Pass 2. What leaves the building?** Read the files that decide what is built and published, before any page code: `index.html`, `package.json`, `.env` and `vite.config.ts`. For every setting, ask what it makes Vite do, and what it promises Vite on your behalf.

**Pass 3. Build, read, search.** Build the site and read everything Vite prints, not only the last line. Look at what is in `dist/`. Then search for the usual suspects. Each hit is a place where the author made a claim that nothing checked.

```bash
cd exercises/ch10/station-website
```

```bash
npx vite build
```

```bash
grep -rnE "/src/|import\.meta\.(glob|env)|import\(|sideEffects|process\.env|require\(|setInterval|max-age|^VITE_" . --exclude-dir=dist --exclude-dir=assets --exclude-dir=notices
```

**Pass 4. Code against promises.** Now read each module with the promises from pass 1 beside it, and ask one question: does this do what that says? Then do the same for `dist/`: is everything the pages need in it, and nothing they should not have?

**Pass 5. Run it as a visitor.** Start the station server, and ask it for the pages and files a visitor would, including the ones they would bookmark. Look at the status and the headers, not only the body.

```bash
node server.mjs
```

```bash
curl -sI http://localhost:8080/planner
```

Most findings come from passes 3 and 4. A search hit is not a bug in itself: the search above matches fifteen lines, and most of them are correct. Part of the job is saying so.

## The site

Do your review here, or in your editor, before running any checks. Write down each finding as you go: the file and line, what a passenger or the railway would notice, and the chapter it comes from.

::: code-group

<<< @/../exercises/ch10/station-website/index.html{html:line-numbers} [index.html]

<<< @/../exercises/ch10/station-website/package.json{json:line-numbers} [package.json]

<<< @/../exercises/ch10/station-website/.env{bash:line-numbers} [.env]

<<< @/../exercises/ch10/station-website/vite.config.ts{ts:line-numbers} [vite.config.ts]

<<< @/../exercises/ch10/station-website/src/main.ts{ts:line-numbers} [main.ts]

<<< @/../exercises/ch10/station-website/src/home.ts{ts:line-numbers} [home.ts]

<<< @/../exercises/ch10/station-website/src/planner.ts{ts:line-numbers} [planner.ts]

<<< @/../exercises/ch10/station-website/src/notices.ts{ts:line-numbers} [notices.ts]

<<< @/../exercises/ch10/station-website/src/tickets.ts{ts:line-numbers} [tickets.ts]

<<< @/../exercises/ch10/station-website/src/departure-board.ts{ts:line-numbers} [departure-board.ts]

<<< @/../exercises/ch10/station-website/server.mjs{js:line-numbers} [server.mjs]

:::

The notices are Markdown files in `src/notices/winter-2026/` and `src/notices/spring-2027/`, the route map is `src/assets/route-map.svg` (6 kB), and `public/` holds `timetable.pdf`.

## The findings

Open these once you have your own list. They are in the order of the exercises below, not in order of importance.

::: details Finding 1
**`src/notices.ts`, line 5: the glob pattern has a variable in it.** `import.meta.glob` is not a function that runs in the browser. Vite expands it during the transform, before any of the site's code has run, and replaces it with an import for each file that matches. At that moment `edition` has no value, so the pattern cannot be read, and it matches nothing. Vite does not complain. The notices page says "No notices." on opening day, which is the week the railway has most to say.

The build output gave it away, for anyone who knew to look: no notice text in any chunk.

The fix is a pattern written out in full, and a filter in code:

```ts
const all = import.meta.glob<string>('./notices/*/*.md', { query: '?raw', import: 'default', eager: true })
const files = Object.fromEntries(Object.entries(all).filter(([path]) => path.startsWith(`./notices/${edition}/`)))
```

This now bundles every edition's notices, and shows one. With a handful of short notices that is a fair price. If the archive grew, the next step would be to drop `eager` and load the chosen edition's files on demand.

This is Chapter 2's checkpoint, in a new place.
:::

::: details Finding 2
**`src/home.ts`, line 9: the route map's path is a string.** To Vite, `/src/assets/route-map.svg` inside a template string is text. Nothing follows it, so the file is not copied into `dist/`, and there is no `/src/` folder in production. The dev server serves files from `src/`, which is why the map was on PORTER's screen. In production, the front page has a broken image where the map should be.

The search found it: the only `/src/` hit outside `index.html`. Vite rewrites the one in `index.html`, because it reads that file.

The fix is to import the file, which tells Vite to copy it, give it a hashed name, and hand back the URL:

```ts
import routeMap from './assets/route-map.svg'
// …
<img src="${routeMap}" alt="…" width="640" />
```

This is Chapter 3's patch, word for word.
:::

::: details Finding 3
**`.env`, line 10, used in `src/tickets.ts`, line 13: a private key in a `VITE_` variable.** The comment on line 9 says the key is private. The prefix on line 10 says the opposite: everything named `VITE_` is written into the JavaScript that every visitor downloads. In the build, `lk_live_4f9b2c71e0d8a6e35b` is in the entry chunk, in plain text.

Read the promises side by side and the fix follows. `tickets.ts` line 1 says the fares endpoint is public. A public endpoint needs no key. Remove the `Authorization` header, the key from `.env`, and its line in `vite-env.d.ts`.

Then there is the part no code change can do. The key has been in the repository, and if the site has been deployed anywhere, it has been published. It has to be replaced: tell Tomasz, who will switch the old one off and issue a new one, and keep the new one away from anything a browser can download.

This is Chapter 5's patch, in its other form. In Chapter 5 PORTER published everything through `define`. Here the config is clean, and the leak is one line in `.env`.
:::

::: details Finding 4
**`src/home.ts`, line 3: the front page imports the planner, to get one number.** `main.ts` line 13 loads the planner lazily, as its comment on line 1 promises. But `home.ts`, which the front page needs straight away, imports `journeyTime` from `planner.ts` statically. A module is in exactly one chunk, so the planner has to be in the entry chunk after all. And because the planner imports `date-fns`, `index.html` now preloads the vendor chunk on every page: 19 kB that most visitors never use.

The build said so, in one line between the file sizes:

```text
[INEFFECTIVE_DYNAMIC_IMPORT] src/planner.ts is dynamically imported by src/main.ts
but also statically imported by src/home.ts, dynamic import will not move module
into another chunk.
```

PORTER's "the front page's script is under 5 kB" was true, and missed the point: the front page also downloads the vendor chunk. The vendor group in `vite.config.ts` is not the problem. It only made the cost easier to overlook.

The fix is to move `runningTimes` and `journeyTime` into a module of their own, `src/running-times.ts`, which both `home.ts` and `planner.ts` import. Then the front page gets the running times, and only the running times.

This is Chapter 7's patch.
:::

::: details Finding 5
**`package.json`, line 5: `"sideEffects": false` is not true of `departure-board.ts`.** `main.ts` line 3 imports `./departure-board` with no names. An import like that is only ever there for what the module does when it runs, and the comment on `departure-board.ts` lines 2 and 3 says what that is: defining the element. That is a side effect, and it is the whole point of the module.

Under `"sideEffects": false`, the bundler was entitled to leave the module out, and it did. The `<departure-board>` in `index.html` is never defined, and a browser draws an unknown element as an empty one. Every page has an empty space where the next departures should be. No warning: from the bundler's point of view, nothing was broken.

The fix is to remove line 5. For an application there is little to gain from the field, and as this shows, a lot to lose. If you keep it, name the module: `"sideEffects": ["./src/departure-board.ts"]`.

This is Chapter 8's patch, word for word.
:::

::: details Finding 6
**`server.mjs`, lines 25 to 27: everything except the page itself is cached for a year.** The comment on line 26 says everything else is fingerprinted by Vite. Only the files in `dist/assets/` are. Two kinds of response are caught by the rule and do not have a hash in their name:

- **`/timetable.pdf`**, from `public/`, which keeps its name on purpose so that the posters can point at it. When the timetable changes, visitors who have downloaded it keep the old one for a year.
- **Every app route.** `/planner` and `/notices` are not files. The fallback on line 48 answers them with `index.html`, and asks `cacheControlFor` about the path that was requested. `/planner` does not end in `.html`, so `index.html` goes out with a year-long, immutable cache. Anyone who bookmarks the planner keeps that version of the site.

It also undermines a correct line elsewhere. The `vite:preloadError` handler on `main.ts` line 38 reloads the page so that the browser fetches the new `index.html`, as Chapter 9 explained. That only works if the page is revalidated. With this rule, a reload on `/planner` may bring back the same old page.

The fix is to cache by kind of file:

```js
export function cacheControlFor(path) {
  if (path.startsWith('/assets/')) return 'public, max-age=31536000, immutable'
  return 'no-cache'
}
```

This is Chapter 9's patch, in a subtler form. PORTER had learned that `index.html` must not be cached, and protected it by name. The rule should protect everything that is not hashed, whatever it is called.
:::

::: details Cleared: hits that are correct
The search matches fifteen lines. Six of them belong to the findings (finding 4 is not among them: the build's warning finds that one). These are the other nine, and each is the author doing the right thing.

- **`index.html` line 19** has `/src/main.ts`, and `type="module"` (Chapter 1). Vite reads `index.html`, follows this path, and rewrites it in the build.
- **`home.ts` line 11** builds the timetable link from `import.meta.env.BASE_URL` (Chapter 3), so it will survive the site moving under a base path.
- **`.env` lines 4 and 7** are `VITE_` variables, and should be: the edition and the fares address are meant to be public.
- **`tickets.ts` line 9** reads that public address.
- **`notices.ts` line 3** reads the edition. Using it at run time is fine; using it in the glob pattern was not.
- **`main.ts` line 13** is the lazy import, as promised.
- **`departure-board.ts` lines 11 and 15** keep the interval's handle and start it, and line 19 clears it when the element is removed. This is what Chapter 4's countdown needed.

Two settings in `vite.config.ts` are also correct, and worth saying so: `sourcemap: 'hidden'` (line 7) produces maps for the fault log without telling every visitor where to find them (Chapter 6), and the vendor group (lines 12 to 14) is Chapter 7's exercise.
:::

## Fix it

Now make the site correct. Each finding has its own check, and all six are in the same folder.

```bash
npm run next
```

<Track ex="10.1" />
<Track ex="10.2" />
<Track ex="10.3" />
<Track ex="10.4" />
<Track ex="10.5" />
<Track ex="10.6" />

When all six are green, build the site again. The build should print no warning, `dist/assets/` should have a route map and a planner chunk, and `index.html` should preload nothing.

:::: details The repaired files (try first)
::: code-group

<<< @/../solutions/ch10/station-website/src/notices.ts{ts} [notices.ts]

<<< @/../solutions/ch10/station-website/src/home.ts{ts} [home.ts]

<<< @/../solutions/ch10/station-website/src/running-times.ts{ts} [running-times.ts]

<<< @/../solutions/ch10/station-website/src/planner.ts{ts} [planner.ts]

<<< @/../solutions/ch10/station-website/src/tickets.ts{ts} [tickets.ts]

<<< @/../solutions/ch10/station-website/.env{bash} [.env]

<<< @/../solutions/ch10/station-website/package.json{json} [package.json]

<<< @/../solutions/ch10/station-website/server.mjs{js} [server.mjs]

:::
::::

## Write the verdict

A review ends with a decision and a reason. Before you open the one below, write yours: three or four sentences, for Edie, who will not read the code. Can the site go live on Saturday? What has to change first? What else would you ask for?

::: details A model verdict
**Not ready to go live.** Six defects. One of them has already done harm that a code change cannot undo.

*Must fix before Saturday:*

1. **The ticketing key is published** (`.env` line 10). Anyone can read it from the site's JavaScript. Remove it from the site, and ask the ticketing company to replace it today: the old key must be treated as public.
2. **Visitors would be stuck on this version** (`server.mjs` lines 25 to 27). Bookmarked pages and the printable timetable are cached for a year. This must be fixed before the first deployment, because it cannot be fixed after.
3. **The departure board is empty on every page** (`package.json` line 5).
4. **The notices page is empty** (`notices.ts` line 5).
5. **The route map is a broken image** (`home.ts` line 9).
6. **The front page downloads the planner and its date library** (`home.ts` line 3). Not visible on a fast connection; very visible at Gullwing Cove.

*Also raised, not blocking:*

- **The site has no tests.** Four of the six defects would have been caught by checking the build output for one string each: the key, the notice text, `customElements.define`, a URL under `/src/`.
- **`tickets.ts` does not handle a failed request.** If the fares endpoint is down, the tickets page says "Loading today's fares…" for ever.
- **The build's warning was not mentioned in the handover.** It pointed at one of the defects.

*About the process:*

The site was described as building without errors, and it does. It builds with a warning, and five of the six defects could be seen in `dist/` by anyone who looked. A successful build means Vite understood the code. It says nothing about whether the site works.

*What was done well:* the structure is clear, the comments are specific enough to check the code against (which is how four of these were found), the source maps, vendor chunk and lazy route are set up correctly, and the deployment handles stale chunks. The defects are in single lines, and every fix is small.
:::

Notice what kind of project this was: well organised, well commented, plausible in every file, building in under a second, and wrong in six places. Every one of the six was a pattern that works in the dev server, or works on PORTER's machine, or was right a few years ago. That is the usual texture of generated code, and of hurried code too. It reads better than it works.

## Logbook

::: logbook
<!-- #region logbook -->
- **Review in passes: promises, configuration, build output, code against promises, then the running site.** Each pass asks one question.
- **Comments are promises. Check each one against the code.** Four of this audit's six findings are a comment and a line that disagree.
- **Read what the build prints, and look in `dist/`.** A build that succeeds with a warning has not succeeded.
- **Search for the usual suspects, and clear the hits that are correct.** Saying why a line is right is part of the review.
- **Review the server as well as the site.** Headers and fallbacks decide what visitors get, and a caching mistake cannot be recalled.
- **Findings reach beyond their own line.** A wrong cache rule on the server undoes a correct reload handler in the page. After a fix, re-read what depended on it.
<!-- #endregion logbook -->
:::

## End of Part 2

That is the mainline. You can read a build and say what is in each chunk and why, split a site so that visitors download what they use, keep out code nothing needs without losing code that something needs, and put the result on a server that serves every version to the people who should see it. You have reviewed four more of PORTER's patches, and now a whole site.

Part 3, **The signal box**, is about Vitest. In this audit, four of the six findings could have been caught by a test of one line. It starts with [Signals](/part3/ch11-signals).
