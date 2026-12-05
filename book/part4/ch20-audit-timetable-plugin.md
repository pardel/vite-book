---
chapter: 20
---

# Audit 2: the timetable plugin

::: mission
No new material today. PORTER has gathered the railway's plugins into one: CSV timetables, the station list, the site's settings, the whole line's timetable for the station screens, and the stand-in feed for the dev server. The timetable office will use it for every station's page from the next edition. Edie wants it reviewed before then.

**You will do:** a full review of a set of Vite plugins and the site that uses them, from `.env` to the dev server's answers, with the plugin's own tests included.

**You will find:** five flaws, from all four parts of the course. Each is a mistake you have caught before, in a new place. Nobody will tell you which file to look in.
:::

::: porter
The timetable plugin is complete. Five small plugins, one call in `vite.config.ts`, and every hook has a filter, as Chapter 19 recommends. Virtual modules use `\0`. The stand-in feed has `apply: 'serve'` and the full timetable has `apply: 'build'`. The CSV parser has tests, including a snapshot of a real timetable, and they pass. The site builds in under 50 milliseconds. It is ready for the next edition.
:::

## How to audit

The passes are the ones from Audit 1. A plugin adds one thing to think about: it runs in Node, with the whole machine within reach, and what it returns goes to every visitor.

**Pass 1. What is it for?** Read the comments in every file, `.env` and `public/_headers` included, and nothing else. Collect the specific promises: "a value with a comma in it is written in double quotes", "never by the pages", "a fixed address", "as the real feed answers".

**Pass 2. What crosses from Node to the browser?** For each plugin, find what it hands over: the code a `load` or `transform` returns, the files `emitFile` writes, the answers a middleware sends. Then ask where that came from, and who can read it.

**Pass 3. Build, read, search.** Build the site, read what Vite prints, and look in `dist/`. Then search:

```bash
cd exercises/ch20/timetable-site
```

```bash
npx vite build
```

```bash
grep -rnE "loadEnv\(|import\.meta\.env|filter: |emitFile|next\(\)|apply: |Snapshot\(|\?url" . --exclude-dir=node_modules --exclude-dir=dist
```

**Pass 4. Code against promises,** with the list from pass 1 beside you. Include the tests: a test is a promise too, and a snapshot is a promise that someone read it.

**Pass 5. Run it as a developer.** Run the tests, start the dev server, and ask the stand-in feed for every station on the page.

```bash
npx vitest run
```

```bash
npx vite
```

```bash
curl -si http://localhost:5173/api/departures/SGR | head -5
```

The search matches fourteen lines. Most are correct.

## The site

Do your review before running any checks. For each finding, write down the file and line, what a passenger, a developer or the railway would notice, and the chapter it comes from.

::: code-group

<<< @/../exercises/ch20/timetable-site/.env{bash:line-numbers} [.env]

<<< @/../exercises/ch20/timetable-site/public/_headers{bash:line-numbers} [public/_headers]

<<< @/../exercises/ch20/timetable-site/vite.config.ts{ts:line-numbers} [vite.config.ts]

<<< @/../exercises/ch20/timetable-site/plugins/index.ts{ts:line-numbers} [plugins/index.ts]

<<< @/../exercises/ch20/timetable-site/plugins/csv.ts{ts:line-numbers} [plugins/csv.ts]

<<< @/../exercises/ch20/timetable-site/plugins/parse-csv.ts{ts:line-numbers} [plugins/parse-csv.ts]

<<< @/../exercises/ch20/timetable-site/plugins/parse-csv.test.ts{ts:line-numbers} [plugins/parse-csv.test.ts]

<<< @/../exercises/ch20/timetable-site/plugins/stations.ts{ts:line-numbers} [plugins/stations.ts]

<<< @/../exercises/ch20/timetable-site/plugins/settings.ts{ts:line-numbers} [plugins/settings.ts]

<<< @/../exercises/ch20/timetable-site/plugins/full-timetable.ts{ts:line-numbers} [plugins/full-timetable.ts]

<<< @/../exercises/ch20/timetable-site/plugins/feed-stub.ts{ts:line-numbers} [plugins/feed-stub.ts]

<<< @/../exercises/ch20/timetable-site/src/main.ts{ts:line-numbers} [src/main.ts]

:::

The timetables are `src/timetables/FPK.csv`, `APL.csv` and `SGR.csv`, as the office's spreadsheet exports them. Here is the first:

<<< @/../exercises/ch20/timetable-site/src/timetables/FPK.csv{text:line-numbers}

The stand-in feed has fixtures for FPK and APL. Stroud Green is a request stop, and the real feed has nothing for it.

## The findings

Open these once you have your own list. They are in the order of the parts of the course they come from.

::: details Finding 1
**`plugins/settings.ts`, line 19: `loadEnv` with the prefix `''` reads every variable there is, and line 27 publishes them all.** The third argument of `loadEnv` is the prefix a variable must start with to be returned. `''` is a prefix every name starts with. So `env` holds every variable in `.env`, including `NORTHERN_HEIGHTS_FEED_TOKEN`, which the comment on lines 10 and 11 of `.env` says is never for the pages. It also holds every variable in the build machine's environment: `PATH`, `HOME`, the user name, and on a CI runner, whatever deploy keys and tokens the pipeline has been given.

Line 27 writes the whole object into a module that the page imports. The build said so, for anyone who wondered why a page with one table needs that much script. On the machine this book was checked on, the page's script was 13.9 kB, and 11 kB of it was environment. After the fix, it was 2.4 kB.

Changing the prefix to `'NORTHERN_HEIGHTS_'` is not enough: the feed token starts with `NORTHERN_HEIGHTS_` too. A prefix says which variables to read. It says nothing about which are safe to publish. Name the ones the pages need:

```ts
const PUBLIC = ['NORTHERN_HEIGHTS_EDITION', 'NORTHERN_HEIGHTS_HELPLINE']
// …
const all = loadEnv(config.mode, config.root, 'NORTHERN_HEIGHTS_')
env = Object.fromEntries(PUBLIC.map((name) => [name, all[name] ?? '']))
```

And, as in Audit 1, the part no code change can do: if this has been deployed anywhere, the feed token has been published, and has to be replaced.

This is Chapter 5's patch, in a plugin. `define: { 'process.env': process.env }` and `loadEnv(mode, root, '')` sent to the browser are the same mistake.
:::

::: details Finding 2
**`plugins/full-timetable.ts`, line 26: a file with a fixed name, written into `assets/`.** The comment on lines 7 to 9 promises that the file keeps its name between editions, which is right: the station screens and the events office at Alexandra Palace fetch it by name. But `public/_headers` lines 3 to 6 cache everything in `assets/` for a year, as immutable, because Vite puts a hash in every name there. This file has no hash.

So when the summer edition is published, every station screen and the events office's system already holds `/assets/timetable.json` from the spring, with permission to keep it until next year, and no reason to ask again. The new timetable reaches nobody who fetched the old one.

The build output showed it, on the line between the page and the script: `dist/assets/timetable.json`, the only name in `assets/` with no hash.

The fix is to write it outside `assets/`, where `_headers` says "ask every time":

```ts
this.emitFile({ type: 'asset', fileName: 'timetable.json', source: … })
```

and to move the link in `src/main.ts`, line 22. The address changes once, so tell the events office at Alexandra Palace. Had the file not needed a fixed name, `name: 'timetable.json'` instead of `fileName` would have let Vite add a hash.

This is Chapter 9's patch, the other way round: there, a page with a fixed name was cached for a year by a rule that was too wide. Here the rule is right, and the file is in the wrong place.
:::

::: details Finding 3
**`plugins/parse-csv.ts`, line 13: the parser splits on every comma, and `parse-csv.test.ts` lines 14 to 19 and 26 to 31 record the result.** The comment on lines 6 and 7 promises that a value in double quotes keeps its commas. Line 13 splits on every comma, so the 08:45 to "Alexandra Palace, for the exhibition" becomes:

```text
to:       "Alexandra Palace      (with the quote mark)
platform: for the exhibition"
note:     1
```

The timetable page says the exhibition train leaves from platform `for the exhibition"`. The 11:45's note, "Saturdays only, from April", loses its second half, and with it the only word that says when the train starts running.

The snapshot test passes, because the snapshot was written from this output. It is all there in the test file, in the `"platform": "for the exhibition""` on line 16. A snapshot is only a test if someone has read it, and checked it against what the code should do. Nobody had.

Fix the parser so that it reads quoted values, and `""` inside them as one quote mark. Then the snapshot test fails, which is right. Read the new output, and when it says what the timetable says, update it with `npx vitest run -u`. Add a test that says in words what a quoted value reads as, so that the next person to update the snapshot has something to check it against.

This is Chapter 14's patch: a snapshot updated to match the bug. The repaired `parse-csv.ts` is below.
:::

::: details Finding 4
**`plugins/csv.ts`, line 15: the filter `/\.csv/` has no `$`.** It matches any id with `.csv` in it, including `src/timetables/FPK.csv?url`, the import on line 4 of `main.ts`. For that import, Vite's asset plugin has already done its job: the code is `export default "data:text/csv;base64,…"`, a URL. The CSV plugin runs after it (it has no `enforce`), receives that line of JavaScript, and parses it as a spreadsheet. A header and no rows: `export default []`.

So `spreadsheet` is an empty array, `href="${spreadsheet}"` is `href=""`, and "Download this timetable as a spreadsheet" downloads the page it is on. Any `?raw` import of a CSV file would break the same way.

The fix is one character:

```ts
filter: { id: /\.csv$/ },
```

PORTER was right that every hook should have a filter. A filter is a promise about which modules a hook is for, and it is only as good as its pattern. Ids in Vite can carry a query: `?url`, `?raw`, `?inline`, `?import`, and others plugins add. End a pattern with `$` unless you mean to match those too.

This is Chapter 17's patch, in a subtler form: there, a transform with no filter rewrote every module. Here the filter is there, and is slightly too wide.
:::

::: details Finding 5
**`plugins/feed-stub.ts`, line 22: a station without a fixture is passed on with `next()`.** The comment on lines 11 and 12 says the stand-in answers 404, as the real feed does. `next()` does not answer. It passes the request on down the stack, to Vite, whose last middleware answers every path it does not recognise with `index.html`, status 200. Pass 5 showed it:

```text
HTTP/1.1 200 OK
Content-Type: text/html
```

On the page, `response.ok` is true, `response.json()` fails on `<!doctype html>`, and Stroud Green's line says `SyntaxError: Unexpected token '<'…`. In production, the real feed answers 404, and the page says "no live information". So the dev server shows a bug that production does not have, and hides the 404 path that production uses. Nobody developing the page has ever seen that path run.

Answer the request instead:

```ts
if (!/^[A-Z]{3}$/.test(code)) return next()
// …
if (!existsSync(file)) {
  res.statusCode = 404
  res.end(JSON.stringify({ error: `No such station: ${code}` }))
  return
}
```

The first line also stops `code` from being anything but a station code before it is used in a file path.

This is Chapter 18's patch, the other way round. PORTER learned there that a middleware must call `next()` for the requests it does not handle. This request it does handle: `/api/departures/` is the stand-in's own path, and the stand-in is the only thing that should answer it.
:::

::: details Cleared: hits that are correct
The search matches fourteen lines. Five belong to the findings. Two more are lines a finding changes, and are correct in themselves. These are the other seven, and each is the author doing the right thing.

- **`main.ts` line 4** imports the spreadsheet with `?url` (Chapter 3). That is the right way to get a URL for a file. Finding 4 is the CSV plugin's fault, not this line's.
- **`main.ts` line 22** builds the link from `import.meta.env.BASE_URL` (Chapter 3). Finding 2 changes the path after it, not this.
- **`settings.ts` line 11** is a comment, and correct: `NORTHERN_HEIGHTS_` variables are not in `import.meta.env`.
- **`settings.ts` lines 22 and 26, and `stations.ts` lines 19 and 23** are the virtual modules' filters. Both resolve to an id starting with `\0` (Chapter 17), and both `load` filters match that id exactly, with `^` and `$` (Chapter 19).
- **`feed-stub.ts` line 17**, `apply: 'serve'` (Chapter 18). The stand-in has no business in the build.
- **`full-timetable.ts` line 15**, `apply: 'build'`. `generateBundle` only runs in a build anyway, so this does not change what happens. It does tell the reader.

Two things the search does not find are also correct. The parser test on line 42 checks blank lines and trimming with an exact `toEqual`, not a snapshot, which is how the quoted-value test should have been written. And no plugin has `enforce`: none of them needs to see code before Vite's own plugins do.
:::

## Fix it

Each finding has its own check, and all five are in the same folder.

```bash
npm run next
```

<Track ex="20.1" />
<Track ex="20.2" />
<Track ex="20.3" />
<Track ex="20.4" />
<Track ex="20.5" />

When all five are green, build the site again. The script should be a fraction of its old size, `dist/assets/` should hold nothing without a hash, and `npx vitest run` should pass with a snapshot that reads like the timetable.

:::: details The repaired files (try first)
::: code-group

<<< @/../solutions/ch20/timetable-site/plugins/settings.ts{ts} [settings.ts]

<<< @/../solutions/ch20/timetable-site/plugins/full-timetable.ts{ts} [full-timetable.ts]

<<< @/../solutions/ch20/timetable-site/plugins/parse-csv.ts{ts} [parse-csv.ts]

<<< @/../solutions/ch20/timetable-site/plugins/parse-csv.test.ts{ts} [parse-csv.test.ts]

<<< @/../solutions/ch20/timetable-site/plugins/csv.ts{ts} [csv.ts]

<<< @/../solutions/ch20/timetable-site/plugins/feed-stub.ts{ts} [feed-stub.ts]

<<< @/../solutions/ch20/timetable-site/src/main.ts{ts} [main.ts]

:::
::::

## Write the verdict

Before you open the one below, write yours, for Edie: can the timetable office use this plugin for the next edition, what must change first, and what else would you ask for?

::: details A model verdict
**Not ready.** Five defects. One has to be treated as a leak whether or not the code is fixed.

*Must fix before the next edition:*

1. **The build publishes the build machine's environment, and the feed token** (`settings.ts` line 19). On the railway's CI, that includes the deploy keys. Fix it, and replace the feed token and any key the CI runner holds.
2. **A new edition would not reach the station screens or the events office at Alexandra Palace** (`full-timetable.ts` line 26). They would keep the old timetable for a year. This has to be fixed before the file is first published, because it cannot be called back afterwards.
3. **Timetables with quoted values are read wrongly** (`parse-csv.ts` line 13). The exhibition train shows a platform called "for the exhibition". The test that should have caught it recorded it instead.
4. **The spreadsheet download link downloads the page** (`csv.ts` line 15).
5. **The dev server's stand-in feed answers 200 with a page** where the real feed answers 404 (`feed-stub.ts` line 22), so the page's 404 handling has never been run by anyone.

*Also raised, not blocking:*

- **Nothing tests the plugins themselves**, only the parser. A test that builds the site and checks the output for the feed token, for an unhashed file in `assets/`, and for the spreadsheet URL would have caught three of the five.
- **`virtual:stations` and the full timetable read the folder once.** Adding a timetable while the dev server runs needs a restart (Chapter 18).
- **The settings module could be smaller.** `define` would put each setting into the code where it is used, with no plugin at all (Chapter 19).

*What was done well:* every hook has a filter, the virtual modules are written by the book, `apply` is used on both the dev-only and the build-only plugin, and the comments are specific enough that four of the five defects were a comment and a line that disagreed. Each fix is a line or two.
:::

Look at where the five came from. Not one is about the plugin API being misused: the hooks are the right hooks, and the filters, `\0` and `apply` are all where they should be. Each defect is a lesson from an earlier part, the environment, caching, snapshots, matching ids, answering requests, met again in a plugin, where it is harder to see because the code that does it is not in the page. PORTER applied this part's rules and forgot the earlier ones. That is the usual way.

## Logbook

::: logbook
<!-- #region logbook -->
- **A plugin is Node code that writes browser code.** For every hook, ask what it hands to the browser, and where that came from.
- **`loadEnv`'s prefix says which variables to read, not which are safe to publish.** Export settings by name.
- **`fileName` in `emitFile` is a fixed name; `name` lets Vite add a hash.** A fixed name does not belong in `assets/`.
- **A snapshot is a test only once someone has read it.** Back each one with a test that says, in words, what matters.
- **End a filter's pattern with `$`.** Ids can carry `?url`, `?raw` and other queries.
- **A stand-in should fail the way the real thing fails.** Otherwise the error path is never run before production.
<!-- #endregion logbook -->
:::

## End of Part 4

That is the engine shed. You can write a plugin that teaches Vite a new kind of file, make modules that do not exist on disk, change the dev server's answers and pages, decide what a save does, and keep a plugin fast and in the right place in the order. You have reviewed three more of PORTER's patches, and a whole plugin.

Part 5, **The control room**, is about Vite+, the toolchain built around Vite: one command for creating, checking, testing, building and running a project's tasks. It starts with [One timetable](/part5/ch21-one-timetable).
