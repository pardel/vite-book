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
| `'/larkspur/timetable.pdf'` | `` `${import.meta.env.BASE_URL}timetable.pdf` `` | Works until the base changes. ([Chapter 3](/part1/ch03-luggage)) |
| `module.hot.accept()` | `import.meta.hot.accept()`, inside `if (import.meta.hot)` | `module` is not defined in the browser. ([Chapter 4](/part1/ch04-changing-carriages)) |
| `const hot = import.meta.hot; hot.accept()` | `import.meta.hot.accept()`, written out in full | Every save reloads the page, without an error. ([Chapter 4](/part1/ch04-changing-carriages)) |
| `setInterval(…)` in a self-accepting module | Keep the handle and clear it in `import.meta.hot.dispose` | One more interval every save. ([Chapter 4](/part1/ch04-changing-carriages)) |
| `process.env.REACT_APP_TICKETS_API` | `import.meta.env.VITE_TICKETS_API` | `process is not defined` in the browser, which tempts the next phrase. ([Chapter 5](/part1/ch05-the-drivers-cab)) |

## In `vite.config.ts`

| PORTER writes | Write instead | If nobody notices |
|---|---|---|
| `define: { 'process.env': JSON.stringify(loadEnv(mode, cwd, '')) }` | Nothing: use `import.meta.env.VITE_*` | Every secret in `.env`, and the build machine's whole environment, is in the bundle. ([Chapter 5](/part1/ch05-the-drivers-cab)) |
| `define: { __EDITION__: 'Spring 2027' }` | `JSON.stringify('Spring 2027')` | A build error, or for a single word, a `ReferenceError` in the page. ([Chapter 5](/part1/ch05-the-drivers-cab)) |
| `process.env.X` inside the config, for a value in `.env` | `loadEnv(mode, import.meta.dirname, 'X')` | `undefined`. The config runs before Vite reads `.env` for your app. ([Chapter 5](/part1/ch05-the-drivers-cab)) |
| `path.resolve(__dirname, 'src')` | `resolve(import.meta.dirname, 'src')` | Works today, because Vite rewrites it when it bundles the config, and prints a warning that a future version will not. Anywhere else in an ES module, `__dirname` is not defined. ([Chapter 2](/part1/ch02-coupling)) |
| `root: 'site'` with `outDir: 'dist'`, run from elsewhere | Paths built from `import.meta.dirname` | Relative paths are resolved from different places; the output goes somewhere unexpected. ([Chapter 1](/part1/ch01-first-light)) |
| The `vite-tsconfig-paths` plugin | `resolve.tsconfigPaths: true` | Still works, but is a dependency Vite no longer needs. ([Chapter 2](/part1/ch02-coupling)) |
| `build.rollupOptions` | `build.rolldownOptions` | Vite 8 bundles with Rolldown. The old name still works, without a warning, so it is a sign of when the config was written rather than a bug. (Part 2) |
| `esbuild: { … }` | `oxc: { … }` | Vite 8 transforms with Oxc. (Part 2) |
| `manualChunks: { vendor: [...] }` | `codeSplitting` groups | The object form was removed. (Part 2) |
| `build: { target: 'es2015' }` | Leave the default, `'baseline-widely-available'`, unless you know who you are supporting | A larger, slower bundle for browsers nobody uses. (Part 2) |

## In tests and tooling

| PORTER writes | Write instead | See |
|---|---|---|
| `jest.fn()`, `jest.mock()` | `vi.fn()`, `vi.mock()` | Part 3 |
| A separate `jest.config.js` with its own aliases and transforms | The `test` block in `vite.config.ts`, which shares everything else | Part 3 |
| `.eslintrc.json`, `.prettierrc`, `lint-staged` | `vp check`, with `lint`, `fmt` and `staged` in `vite.config.ts` | Part 5 |

The rows marked Part 2, 3 and 5 are explained, with exercises, in those parts.
