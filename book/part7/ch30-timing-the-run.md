---
chapter: 30
---

# Timing the run

::: mission
Opening day is in a month. The railway's inspector will ride the line with a stopwatch, and so will the passengers: a page that takes four seconds on a phone at Gullwing Cove is a train that leaves late. Edie wants everything faster. Wilf wants to know what "faster" means, and how anybody will know.

**You will learn:** how to see where time goes in the dev server and in a build, Vite's debug logs, CPU profiles, warming up the dev server, analysing what is in a bundle, and which numbers are worth chasing.

**You will catch:** a speed-up that was never measured, that saves nothing, and costs every passenger.
:::

## Measure, then change

Every speed-up starts with a number, and ends with the same number, measured the same way, after the change. Without the first, you do not know what to fix. Without the second, you do not know that you fixed it. And there are two sets of numbers, for two different people:

| Whose time | What to measure | Who waits |
|---|---|---|
| **The developer's** | Dev server start, first page load, update after a save, build time, test time | You and your colleagues, many times a day |
| **The passenger's** | Bytes downloaded, number of requests, time to the first useful screen | Everyone who opens the site, every time |

A change that trades the passenger's time for the developer's has to be very good for the developer, because there are more passengers.

## Where the dev server's time goes

The dev server transforms each module the first time the browser asks for it (Chapter 1). Its debug logs say how long each one took:

```text
$ npx vite --debug transform
vite:transform 9.26ms /src/main.ts
vite:transform 2.41ms /src/planner/index.ts
vite:transform 0.67ms /src/planner/route.ts
```

- **`--debug`** on its own prints everything: config loading, resolving, the optimizer, every request. **`--debug transform`** (or `resolve`, `deps`, `hmr`, `time`) picks one area, and **`--filter text`** keeps only the lines that contain it.
- **Plugins** are usually where unexpected time goes. Chapter 19's hook filters and measurements are the tools for that.
- **`npx vite --profile`** starts the dev server with Node's profiler ready: press **`p`** then Enter to start and stop it, and Vite writes a `.cpuprofile` file. `npx vite build --profile` profiles the whole build, and writes `vite-profile.cpuprofile` when it finishes. Open either in Chrome's DevTools (Performance panel), or in VS Code, to see which functions took the time.

::: warning One dev server at a time
Vite 8.4 refuses to start a second dev server for the same project: `Found another Vite dev process for this project at http://localhost:5173/`. The first is usually still running in a forgotten terminal. `--bypass-lock` starts another anyway.
:::

### Warming up

The first request for a page starts a **waterfall**: the browser asks for `main.ts`, Vite transforms it, the browser finds its imports and asks for them, Vite transforms those, and so on, one level at a time. After that, everything is cached, and the page is fast. So the slow load is the first one after the dev server starts, which is the one you notice.

If you know which files will be asked for, the dev server can transform them as it starts:

```ts
server: {
  warmup: {
    clientFiles: ['./src/planner/index.ts'],
  },
},
```

The listed files, and everything they import statically, are transformed and cached before any request. Warm what nearly every session needs, and nothing more: every warmed file is work done at every start, whether anyone asks for it or not.

## Exercise: Warm-up

```bash
npm run next
```

<Track ex="30.1" />

The journey planner is loaded when a visitor presses its button, so its modules are transformed then, one request at a time. Warm it, and leave the archive cold.

The check starts the dev server, waits for it to settle, and looks at which modules it has transformed.

## What is in the bundle

`vite build` prints the size of each file it writes. That says how big the bundle is, but not why. For why, Rolldown has a **bundle analyzer**, which writes a report of every module in every chunk:

```ts
import { bundleAnalyzerPlugin } from 'rolldown/experimental'
import { defineConfig } from 'vite'

export default defineConfig(({ mode }) => ({
  build: {
    rolldownOptions: {
      plugins: mode === 'analyze' ? [bundleAnalyzerPlugin({ format: 'md' })] : [],
    },
  },
}))
```

`npx vite build --mode analyze` then writes `dist/analyze-data.md` (or `.json` without `format`):

```text
## Largest Modules by Output Contribution

| Output Bytes | % of Total | Module |
|--------------|------------|--------|
| 24.4 kB | 125.8% | `node_modules/date-fns/format.js` |
| 22.6 kB | 116.3% | `node_modules/date-fns/_lib/format/formatters.js` |
| 4.2 kB | 21.7% | `node_modules/date-fns/constants.js` |
```

It also lists each entry's chunks, the chains of imports that pulled each module in, and suggestions. The plugin is **experimental**, so its output may change, and its byte counts are measured before minification (hence percentages over 100). What it is good for is the ranking: the top of that table is where to look.

Two habits make it safe:

- **Only in a mode of its own.** The report is written into `dist/`, and `dist/` is what gets published. A config that is a function of `mode` (Chapter 5) keeps it out of ordinary builds.
- **Measure the page, not only the bundle.** The Network panel in the browser's DevTools, with throttling set to a slow phone network, shows what the passenger downloads and when. Chapter 7's lazy chunks are invisible in a total, and obvious in a waterfall.

## Exercise: The heaviest wagon

<Track ex="30.2" />

The home page shows one line of text, and its script is over a hundred kilobytes. Add the analyzer, find out why, and fix it.

::: details Reference solutions (try first)
<<< @/../solutions/ch30/e01-warmup/vite.config.ts

<<< @/../solutions/ch30/e02-heaviest-wagon/vite.config.ts

<<< @/../solutions/ch30/e02-heaviest-wagon/src/main.ts
:::

## Numbers worth chasing

Not every number is worth the same effort. Some rules of thumb, for Vite 8:

- **Build time** is rarely Vite's own. Rolldown and Oxc are fast enough that a slow build is usually a plugin, a type check run as part of the build (`tsc && vite build`), or gzip size reporting on a big site: `build.reportCompressedSize: false` turns that last one off, and changes nothing that is shipped.
- **Dev server start** is usually dependency pre-bundling (Chapter 2), done once and cached. `--force` redoes it. A start that is slow every time is a plugin, or too much warm-up.
- **Test time** is usually the environment: `jsdom` costs far more than `node` per test file (Chapter 14). `vp test --reporter=verbose` (or `vitest --reporter=verbose`) shows each file's time, and the summary line splits it into `transform`, `setup`, `import`, `tests` and `environment`.
- **The passenger's time** is bytes and round trips. Minified, compressed, split so that the first page loads only what it needs, cached for a year when hashed (Chapter 9).

<Quiz id="q-30-1">

A team adds `server.warmup.clientFiles: ['./src/**/*.ts']` to make the dev server faster. What happens?

- [ ] Every page loads faster, with no cost
  - Every file is transformed at every start, including ones nobody opens that day. Starting is slower, and the server holds more in memory.
- [x] The first load of every page is faster, and every dev server start does more work
  - That can be a good trade for a small project, and a poor one for a large one. Warm the entry points of the pages most sessions use, and measure the start time before and after.
- [ ] Nothing: warm-up only applies to `node_modules`
  - Pre-bundling is for `node_modules`. Warm-up is for your own source files.

</Quiz>

## Patch review: the fast build

::: porter
CI builds have been slow, so I have turned off the two slowest steps of every build: minification and compressed size reporting. Minifying is the most expensive thing a bundler does, and the station screens are on the railway's own network, so the size of the script does not matter there.
:::

Nobody had timed the build before, and nobody timed it after. Here is the station screens' config.

<Review id="r-30" flaw="9" nudge="How long does each of the two steps take? What does turning each off change for the screens?">

```ts:line-numbers
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  build: {
    // Builds were slow, so these are off. Minifying is the slowest step of
    // any build, and the station screens are on the railway's own network.
    minify: false,
    reportCompressedSize: false,
  },
})
```

<div class="verdict">

**Line 9 turns off minification, to save time that was never measured, and it saves none.** Measured on this project, three builds each:

| | `minify: false` | Minified (the default) |
|---|---|---|
| Vite's own timing (`built in`) | 128 to 217 ms | 128 to 232 ms |
| Script | **643 kB** (122 kB gzipped) | **239 kB** (73 kB gzipped) |

The difference in build time is smaller than the difference between two runs of the same build. Oxc's minifier is fast: the "most expensive thing a bundler does" was true of minifiers ten years ago, and is folklore now. The difference in the script is not folklore. Every station screen downloads 400 kB more JavaScript every time it starts, and parses all of it, on hardware chosen because it was cheap. "The railway's own network" is the one at Gullwing Cove, with one bar.

Line 10 is fine. Computing gzip sizes for the build's report is real work on a large site, CI never reads the numbers, and turning it off changes nothing that is shipped. It was not slow here either, but it costs the passengers nothing. That is the test for a build speed-up: what does it change in `dist/`?

And the claim "builds have been slow" needed a number before anything changed. A build of a few hundred milliseconds inside a CI job of several minutes is not where the time goes: installing dependencies, starting browsers for tests, and the type check usually are. `vp run` (Chapter 23) prints the time each task took and what the cache saved, which is the place to start.

</div>
</Review>

```bash
npm run check 30.3
```

<Track ex="30.3" />

The check builds the station screen and measures the script.

::: details Reference solution (try first)
<<< @/../solutions/ch30/e03-porter-minify/vite.config.ts
:::

## Logbook

::: logbook
<!-- #region logbook -->
- **No speed-up without a number before and after**, measured the same way, more than once.
- **Ask whose time it saves.** A developer's second is not worth a passenger's 400 kB.
- **`--debug transform` times each module, and `--profile` records where the CPU went.**
- **Warm up what nearly every session needs, and nothing else.** Every warmed file is work at every start.
- **Analyse the bundle in a mode of its own.** The report is written into `dist/`.
- **A build speed-up should change nothing in `dist/`.** `reportCompressedSize: false` passes that test; `minify: false` does not.
<!-- #endregion logbook -->
:::

Next: [New rolling stock](/part7/ch31-new-rolling-stock), where the railway upgrades, and PORTER brings a config from three major versions ago.
