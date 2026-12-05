# PORTER's phrasebook

PORTER learned JavaScript tooling from an archive that runs several years behind. Its code is not random: it is usually what was right in 2021 or 2022, written with confidence. Once you know the phrases, you can translate.

Each row is an idiom PORTER reaches for, what to write in its place, and what happens if nobody notices. Every "what happens" was checked against Vite 8.

## In browser code

| PORTER writes | Write instead | If nobody notices |
|---|---|---|
| `<script src="/src/main.ts">` | `<script type="module" src="/src/main.ts">` | Works in the dev server. The build warns, leaves the tag alone, and the page is blank in production. ([Chapter 1](/part1/ch01-first-light)) |
| `require('./stations.json')` | `import stations from './stations.json'` | Builds. The dev server's page throws `require is not defined`. ([Chapter 2](/part1/ch02-coupling)) |
| `module.exports = …` | `export …` | The same: CommonJS is for Node, not for the browser. ([Chapter 2](/part1/ch02-coupling)) |
| `import data from './line.json'` then `data.name` | `import { name } from './line.json'` | Every field of the file is published, not just the one you read. ([Chapter 2](/part1/ch02-coupling)) |
| ``import.meta.glob(`./notices/${year}/*.md`)`` | A literal pattern: `import.meta.glob('./notices/*/*.md')`, then filter | Silently matches nothing: the page is empty. ([Chapter 2](/part1/ch02-coupling)) |
| `import.meta.globEager('./notices/*.md')` | `import.meta.glob('./notices/*.md', { eager: true })` | Left in the bundle as written. Builds, then throws when it runs. ([Chapter 2](/part1/ch02-coupling)) |
| `import.meta.glob('./notices/*.md', { as: 'raw' })` | `{ query: '?raw', import: 'default' }` | The old option is ignored, so each file is imported as JavaScript. Builds, then fails when it runs. ([Chapter 2](/part1/ch02-coupling)) |
| `<img src="/src/assets/route-map.svg">` in a string | `import routeMap from './assets/route-map.svg'` | Works in the dev server. A broken image in production, with no warning. ([Chapter 3](/part1/ch03-luggage)) |
| `'/northern-heights/timetable.pdf'` | `` `${import.meta.env.BASE_URL}timetable.pdf` `` | Works until the base changes. ([Chapter 3](/part1/ch03-luggage)) |
| `module.hot.accept()` | `import.meta.hot.accept()`, inside `if (import.meta.hot)` | `module` is not defined in the browser. ([Chapter 4](/part1/ch04-changing-carriages)) |
| `const hot = import.meta.hot; hot.accept()` | `import.meta.hot.accept()`, written out in full | Every save reloads the page, without an error. ([Chapter 4](/part1/ch04-changing-carriages)) |
| `setInterval(…)` in a self-accepting module | Keep the handle and clear it in `import.meta.hot.dispose` | One more interval every save. ([Chapter 4](/part1/ch04-changing-carriages)) |
| `process.env.REACT_APP_TICKETS_API` | `import.meta.env.VITE_TICKETS_API` | `process is not defined` in the browser, which tempts the next phrase. ([Chapter 5](/part1/ch05-the-drivers-cab)) |
| `VITE_TICKETS_KEY=lk_live_…` in `.env` | Keep private keys on a server. Only values the public may see are named `VITE_` | The key is in the JavaScript every visitor downloads. ([Chapter 5](/part1/ch05-the-drivers-cab), [Chapter 10](/part2/ch10-audit-station-website)) |
| `import { helper } from './planner'` in a page that loads at once | Move the shared code into a small module of its own | The lazy chunk is merged back into the entry, with everything it imports. The build prints `INEFFECTIVE_DYNAMIC_IMPORT`. ([Chapter 7](/part2/ch07-junctions)) |

## In `vite.config.ts`

| PORTER writes | Write instead | If nobody notices |
|---|---|---|
| `define: { 'process.env': JSON.stringify(loadEnv(mode, cwd, '')) }` | Nothing: use `import.meta.env.VITE_*` | Every secret in `.env`, and the build machine's whole environment, is in the bundle. ([Chapter 5](/part1/ch05-the-drivers-cab)) |
| `define: { __EDITION__: 'Spring 2027' }` | `JSON.stringify('Spring 2027')` | A build error, or for a single word, a `ReferenceError` in the page. ([Chapter 5](/part1/ch05-the-drivers-cab)) |
| `process.env.X` inside the config, for a value in `.env` | `loadEnv(mode, import.meta.dirname, 'X')` | `undefined`. The config runs before Vite reads `.env` for your app. ([Chapter 5](/part1/ch05-the-drivers-cab)) |
| `path.resolve(__dirname, 'src')` | `resolve(import.meta.dirname, 'src')` | Works today, because Vite rewrites it when it bundles the config, and prints a warning that a future version will not. Anywhere else in an ES module, `__dirname` is not defined. ([Chapter 2](/part1/ch02-coupling)) |
| `root: 'site'` with `outDir: 'dist'`, run from elsewhere | Paths built from `import.meta.dirname` | Relative paths are resolved from different places; the output goes somewhere unexpected. ([Chapter 1](/part1/ch01-first-light)) |
| The `vite-tsconfig-paths` plugin | `resolve.tsconfigPaths: true` | Still works, but is a dependency Vite no longer needs. ([Chapter 2](/part1/ch02-coupling)) |
| `build.rollupOptions` | `build.rolldownOptions` | Vite 8 bundles with Rolldown. The old name still works, without a warning, so it is a sign of when the config was written rather than a bug. ([Chapter 6](/part2/ch06-making-up-the-train)) |
| `esbuild: { … }` | `oxc: { … }` | Vite 8 transforms with Oxc. ([Chapter 6](/part2/ch06-making-up-the-train)) |
| `terserOptions: { compress: { drop_console: true } }` | `rolldownOptions.output.minify.compress.dropConsole` | Ignored unless `minify` is `'terser'`. The build succeeds and the logging stays. ([Chapter 6](/part2/ch06-making-up-the-train)) |
| `manualChunks: { vendor: [...] }` | `codeSplitting: { groups: [{ name: 'vendor', test: /node_modules/ }] }` | The build fails: `manualChunks is not a function`. ([Chapter 7](/part2/ch07-junctions)) |
| `build: { target: 'es2015' }` | Leave the default, `'baseline-widely-available'`, unless you know who you are supporting | A larger, slower bundle for browsers nobody uses, and still no polyfills: the target changes syntax, not APIs. ([Chapter 6](/part2/ch06-making-up-the-train)) |
| `"sideEffects": false` in an app's `package.json` | Leave it out, or list the modules that do have side effects | Modules imported only for their effects (`import './departure-board'`) are dropped. No warning. ([Chapter 8](/part2/ch08-empty-wagons)) |
| `build: { minify: false }`, to make builds faster | Leave minification on. Measure first; `reportCompressedSize: false` is the setting that saves time and ships the same files | The build is a few milliseconds faster, and every visitor downloads nearly three times the JavaScript. ([Chapter 30](/part7/ch30-timing-the-run)) |
| A bundle analyzer plugin in every build | Only in a mode of its own: `mode === 'analyze'` | The report is written into `dist/`, and published with the site. ([Chapter 30](/part7/ch30-timing-the-run)) |
| `esbuild: { drop: ['console'] }` | `rolldownOptions: { treeshake: { manualPureFunctions: ['console.log'] } }` | Ignored, without a warning. Every `console.log` ships, with whatever it logs. ([Chapter 31](/part7/ch31-new-rolling-stock)) |
| `resolve: { browserField: false }` | `resolve.mainFields` without `'browser'` | A warning, and the setting is ignored: packages' `"browser"` builds are used again. ([Chapter 31](/part7/ch31-new-rolling-stock)) |
| `optimizeDeps: { esbuildOptions: { … } }` | `optimizeDeps: { rolldownOptions: { … } }` | Partly translated, with a warning on every start. ([Chapter 31](/part7/ch31-new-rolling-stock)) |
| `build: { polyfillModulePreload: false }` | `build: { modulePreload: { polyfill: false } }` | Still honoured, with a warning on every build. ([Chapter 31](/part7/ch31-new-rolling-stock)) |

## On the server

| PORTER writes | Write instead | If nobody notices |
|---|---|---|
| `Cache-Control: public, max-age=31536000, immutable` for every response | A year only for `/assets/`, `no-cache` for everything else | Visitors keep `index.html`, and the version it points at, for a year. It cannot be recalled. ([Chapter 9](/part2/ch09-departures)) |
| A cache rule that protects `index.html` by name | A rule that caches only what has a hash in its name | App routes such as `/planner`, served with `index.html`, and files from `public/` are cached for a year. ([Chapter 10](/part2/ch10-audit-station-website)) |
| No fallback, because `vite preview` worked | A fallback to `index.html` for paths with no extension | Bookmarks and reloads on app routes are 404s. ([Chapter 9](/part2/ch09-departures)) |

## In tests

| PORTER writes | Write instead | If nobody notices |
|---|---|---|
| `jest.fn()`, `jest.mock()`, `jest.spyOn()` | `vi.fn()`, `vi.mock()`, `vi.spyOn()`, imported from `vitest` | `jest is not defined`. ([Chapter 11](/part3/ch11-signals)) |
| Tests in `src/__tests__/refunds.ts` | `src/refunds.test.ts` | Vitest never runs the file, and the suite passes without it. ([Chapter 11](/part3/ch11-signals)) |
| A separate `vitest.config.ts` (or `jest.config.js`) with its own settings | The `test` block in `vite.config.ts`, or `mergeConfig` with `'./vite.config.ts'` | The tests lose the app's aliases and `define`s: `Cannot find package '@line/stations'`. ([Chapter 11](/part3/ch11-signals)) |
| `promise.then((x) => expect(x)…)`, neither returned nor awaited | `expect(await promise)…` | The test passes before the assertion runs. ([Chapter 12](/part3/ch12-waiting-for-trains)) |
| `try { await f() } catch (e) { expect(e)… }` | `await expect(f()).rejects.toThrow(CancelledError)` | Passes when nothing is thrown. ([Chapter 12](/part3/ch12-waiting-for-trains)) |
| `vi.useFakeTimers()` with nothing to undo it | `afterEach(() => vi.useRealTimers())` | The next test inherits the fake clock, and anything it awaits waits for ever. ([Chapter 12](/part3/ch12-waiting-for-trains)) |
| A `vi.spyOn` in the first test that later tests rely on | A stand-in in every test that needs one, and `restoreMocks: true` | The tests pass together and fail alone, or in another order. ([Chapter 13](/part3/ch13-dummy-loads)) |
| A `vi.mock` factory that uses a variable from the file | The answer set inside each test, or `vi.hoisted(() => …)` | `Cannot access '…' before initialization`: the factory is hoisted above the variable. ([Chapter 13](/part3/ch13-dummy-loads)) |
| `document.querySelector('td:nth-child(2)')` | `screen.getByRole('cell', { name: … })`, `getByLabelText`, `getByText` | The test breaks when a column is added, and never notices a missing label. ([Chapter 14](/part3/ch14-inspection-photographs)) |
| `input.value = 'Highgate'` to fill in a form | `await user.selectOptions(…)`, `await user.type(…)` from `user-event` | The page's own event handlers never run. ([Chapter 14](/part3/ch14-inspection-photographs)) |
| `vitest -u` when a snapshot fails | Read the diff first: fix the code if the change is a bug | The bug is written into the snapshot, and the test checks that it stays. ([Chapter 14](/part3/ch14-inspection-photographs)) |
| `await new Promise((r) => setTimeout(r, 1000))` before an assertion | `await expect.element(locator).toBeVisible()` | Too short on a slow machine, too long on a fast one: a test that fails at random. ([Chapter 15](/part3/ch15-real-track)) |
| `coverage.exclude: ['src/delay-repay.ts']` because it is hard to test | Tests for it, or a lower threshold with a comment saying why | The report says 100% of a codebase that no longer includes the risky file. ([Chapter 16](/part3/ch16-track-survey)) |
| A shared `vi.fn()` whose calls are counted across tests | A `vi.fn()` inside each test that uses one | Vitest 5 clears every mock's calls before each test, so the counts are wrong. `clearMocks: false` makes them pass, and keeps the tests dependent on each other. ([Chapter 31](/part7/ch31-new-rolling-stock)) |

## In plugins

| PORTER writes | Write instead | If nobody notices |
|---|---|---|
| `transform(code) { … }`, with no check of the id | `transform: { filter: { id: /\.csv$/ }, handler(code) { … } }` | The hook rewrites every module, `node_modules` included. ([Chapter 17](/part4/ch17-inside-the-engine)) |
| `resolveId` returning `'virtual:stations'` | `'\0virtual:stations'` | Other plugins may treat the id as a file. ([Chapter 17](/part4/ch17-inside-the-engine)) |
| `if (!req.url?.startsWith('/api/')) return` in a middleware | `return next()`, or mount it at its path: `server.middlewares.use('/api', fn)` | Every other request waits for ever, and the page never loads. ([Chapter 18](/part4/ch18-working-in-the-yard)) |
| `html.replace('</head>', …)` in `transformIndexHtml` | Return tag descriptors: `{ tag, attrs, injectTo: 'head' }` | Works on the page it was written for. ([Chapter 18](/part4/ch18-working-in-the-yard)) |
| A plugin that turns a file into JavaScript, with no `enforce` | `enforce: 'pre'` | Vite's own plugin reads the file first, and fails on it. ([Chapter 19](/part4/ch19-fast-engines)) |
| `this.parse(code)` in a hook with no filter | `filter: { id: …, code: 'the text you are looking for' }` | Every module in the build is parsed, to change two. ([Chapter 19](/part4/ch19-fast-engines)) |
| `loadEnv(mode, root, '')`, exported to the page | The public settings, picked by name | The build machine's whole environment, and every secret in `.env`, is in the bundle. ([Chapter 20](/part4/ch20-audit-timetable-plugin)) |
| `filter: { id: /\.csv/ }` | `/\.csv$/` | `FPK.csv?url` and `?raw` are transformed too, and come out wrong. ([Chapter 20](/part4/ch20-audit-timetable-plugin)) |
| `emitFile({ fileName: 'assets/timetable.json' })` | `name: 'timetable.json'` for a hash, or a fixed name outside `assets/` | A file with no hash is cached for a year as if it had one. ([Chapter 20](/part4/ch20-audit-timetable-plugin)) |

## Across environments and frameworks

| PORTER writes | Write instead | If nobody notices |
|---|---|---|
| `const narrow = window.matchMedia(…)` at the top of a module | A CSS media query, or the check inside code only the browser runs | The server cannot import the module: `window is not defined`, and every page is down. ([Chapter 26](/part6/ch26-rendering-at-the-station)) |
| `import { fareTable } from './fares.server'` in browser code | `fetch('/api/fares')`, `import type` for the types, and a plugin that fails the client build on `.server.ts` imports | `Module "node:fs" has been externalized for browser compatibility`, and the module's secrets are in the bundle. ([Chapter 27](/part6/ch27-many-gauges)) |
| A VitePress data loader with no `watch` | `watch: ['./rota/*.json']`, and `load(watchedFiles)` | The dev server shows the data it read when it started. ([Chapter 28](/part6/ch28-volunteers-handbook)) |
| A library built with `build.lib` and nothing external | `rolldownOptions.external` for the framework, and a `peerDependencies` entry | Two copies of React: `Invalid hook call`. ([Chapter 29](/part6/ch29-frameworks)) |

## In tooling

| PORTER writes | Write instead | If nobody notices |
|---|---|---|
| `"vitest": "4.1.12"` beside `vite-plus`, and `"test": "vitest run"` | No `vitest` of your own: `"test": "vp test"`, imports from `vite-plus/test`, `@vitest/*` at the bundled version | `vp test` and `npm test` run different Vitests, and CI fails on start. ([Chapter 21](/part5/ch21-one-timetable)) |
| `vitest.config.ts` left after `vp migrate` | Its settings in the `test` block of `vite.config.ts`, and the file deleted | `vp test` reads it, and ignores the `test` block. ([Chapter 21](/part5/ch21-one-timetable)) |
| `lint: {}`, trusting the defaults | `categories: { correctness: 'error' }` and `options: { typeAware: true, typeCheck: true }` | Correctness findings are warnings, types are not checked, and `vp check` passes. ([Chapter 22](/part5/ch22-inspection)) |
| `/* oxlint-disable */`, `// @ts-ignore` | Fix the code, or disable one rule on one line, with a reason | A green check on a bug the tools had found. ([Chapter 22](/part5/ch22-inspection)) |
| A cached task that reads an undeclared environment variable | `cache: { env: ['NORTHERN_HEIGHTS_EDITION'] }` | The task never sees the variable, and a change to it is a cache hit. ([Chapter 23](/part5/ch23-timetabled-work)) |
| A cached `publish` or `deploy` task | `cache: false` | The second run replays the first one's output, and publishes nothing. ([Chapter 23](/part5/ch23-timetabled-work)) |
| `"ready": "vp check && vp run -r build"` | Build the libraries first: `vp run -r build && vp check` | A fresh clone cannot find the library's types: `TS2307`. ([Chapter 24](/part5/ch24-the-network)) |
| `import … from '../../../packages/fares/src/price'` | `import … from '@northern-heights/fares'`, with `"workspace:*"` | The app passes while the package as published is broken. ([Chapter 24](/part5/ch24-the-network)) |
| A runtime dependency in `devDependencies` | `dependencies`, or `peerDependencies` for a framework | `vp pack` copies the whole package into the library. ([Chapter 25](/part5/ch25-rolling-stock)) |
| An `exports` map written by hand | `pack: { exports: true, publint: true }` | The map names files the build does not write, and only the users find out. ([Chapter 25](/part5/ch25-rolling-stock)) |
