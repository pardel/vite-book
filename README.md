# The Northern Heights Line

A hands-on course in **Vite**, **Vitest** and **Vite+** for programmers who want to use their build tools with understanding and, just as much, to judge tooling code they did not write.

The Northern Heights Line is a north London railway, closed to passengers in 1954 and, in this story, reopening after seventy years. You are its first web engineer. You build its departure boards, website and ticket office one short session at a time, and you review the patches written by PORTER, the railway's well-read and slightly out-of-date AI assistant. PORTER's code always builds. It is not always right.

The line is real: the Northern Heights ran from Finsbury Park through Highgate to Alexandra Palace, and its track is now the Parkland Walk. Everything else is invented: the trust, its people, the reopening, and the line's distances, fares and timetables.

**Read the book:** <https://pardel.github.io/vite-book/>

## Start

You need Node.js 22.12 or newer, and git.

```bash
git clone https://github.com/pardel/vite-book.git
```

```bash
cd vite-book
```

```bash
npm install
```

```bash
npx playwright install chromium
```

```bash
npm run signals
```

The Playwright step downloads the browser that Chapter 15's tests run in. `npm run signals` shows every exercise and whether it passes: the signal box. Then open the book at [Setup](https://pardel.github.io/vite-book/setup) and follow along.

| Command | What it does |
|---|---|
| `npm run signals` | Show every exercise, red or green |
| `npm run next` | Check the first exercise that is still red |
| `npm run check 1.2` | Check one exercise |
| `npm run hint` | One more hint for the next exercise (`npm run hint 1.2` for a given one) |
| `npm run solution 1.2` | Print a reference solution |
| `npm run yard 1.2` | Open an exercise in Vite's dev server |
| `npm run book` | Run the book locally |

## How it is organised

Each chapter is a 30 to 45 minute session: a lesson in the book with real commands and their real output, checkpoints that ask you to predict what Vite will do, three or four exercises in this repository, and one PORTER patch to review in the book and fix in the repository.

The checks do not read your code for the right words. They run real Vite builds and real dev servers against each exercise, through Vite's JavaScript API, and look at what comes out: the files in the build, what the dev server sends the browser, and whether a save is a hot update or a full reload.

| Path | Contents |
|---|---|
| `book/` | The book, a VitePress site. Chapters are in `book/partN/`. |
| `exercises/chNN/eNN-name/` | One small Vite project per exercise: the files you edit |
| `checks/chNN/` | The Vitest checks that decide whether an exercise is done |
| `checks/support/rail.ts` | Helpers the checks share: builds, dev servers, hot updates |
| `solutions/chNN/` | Reference solutions: only the files that change |
| `signal/` | The signal box runner, and `manifest.json`, which lists every part, chapter, exercise and hint |
| `scripts/verify.mjs` | Checks the course itself: every exercise fails unsolved and passes solved |
| `sync/` | The optional Cloudflare Worker that syncs progress between devices, encrypted |

### Progress and sync

The book remembers which checkpoints you have answered, which patches you have reviewed and which exercises you have ticked, with the time of each, in your browser's `localStorage` (`book/.vitepress/theme/progress.ts`). **My progress** (`/progress`) shows it all: how far along the line you are, a calendar of your learning days, each part's progress and where to carry on.

**Settings** (`/settings`) offers sync between devices, backup files and a reset. Sync is off until you turn it on. Then your browser encrypts your progress with a key made from a private sync code and keeps the encrypted copy with **Cloudflare**, in a small Cloudflare Worker that stores it in Workers KV (`book/.vitepress/theme/sync.ts`). Cloudflare can see the encrypted copy and, like any web service, your IP address, but not your progress. See [`sync/README.md`](sync/README.md) for how it works and how to deploy your own Worker.

## Status

The course is planned as seven parts and 33 chapters; the [timetable](https://pardel.github.io/vite-book/timetable) lists them all, with what PORTER gets wrong in each.

**Part 1, The shunting yard** (Vite's dev server) is complete: five chapters and 18 exercises, covering the dev server and the build, modules and pre-bundling, CSS and assets, hot module replacement, and modes and environment variables.

**Part 2, The mainline** (production builds) is complete: five chapters and 19 exercises, covering what `vite build` does and which tool does each step, source maps, build targets and the manifest, code splitting and chunk groups, tree-shaking and `sideEffects`, deployment and caching, and a first audit of a whole site.

**Part 3, The signal box** (testing with Vitest) is complete: six chapters and 20 exercises, covering tests and their config, async code and fake timers, mocks and spies, DOM tests with Testing Library, snapshots, browser mode with Playwright and screenshot comparison, coverage, projects and setup files. In Part 3 you write the tests, and the checks change the code under test to find out whether your tests notice.

**Part 4, The engine shed** (plugins) is complete: four chapters and 14 exercises, covering the plugin hooks that resolve, load and transform modules, virtual modules, dev-server middleware, `transformIndexHtml` and `hotUpdate`, hook filters, `enforce` and caching, and a second audit, of a set of plugins and the site that uses them.

**Part 5, The control room** (Vite+) is complete: five chapters and 14 exercises, covering the `vp` command and one `vite.config.ts` for every tool, `vp migrate`, `vp check` with Oxlint, Oxfmt and type checking, cached tasks with `vp run` and their environment variables, a pnpm monorepo with dependency-ordered builds, and libraries with `vp pack`, type declarations, the `exports` map and publint. Vite+ is installed with the course, and every Part 5 check runs `vp` on a copy of your folder.

**Part 6, Other gauges** (beyond the browser) is complete: four chapters and 12 exercises, covering server-side rendering in the dev server and the build, hydration and externals, the Environment API with environment-aware plugins and an edge build, VitePress with Vue components and data loaders, and the Vue and React plugins and the meta-frameworks built on Vite.

**Part 7, Opening day** (the line in service) is complete: four chapters and 15 exercises, covering debug logs, CPU profiles, dev server warm-up and bundle analysis, upgrading across major versions of Vite and Vitest and the options that change silently, a third audit, of the whole monorepo, tools first, and a capstone on another railway's project, ending in a written verdict.

The course is complete: seven parts, 33 chapters and 112 exercises. The two appendices, the reviewer's logbook and PORTER's phrasebook, collect every chapter's lessons in one place.

## Versions

Everything is pinned to exact versions in `package.json`, and the book's output was produced with them: Vite 8.4.1, Vitest 5.1.2 and VitePress 2.0.0-alpha.21. If you use other versions, most of the course still applies, but hashes, messages and some defaults will differ.

## Working on the course

See [AUTHORING.md](AUTHORING.md) for how chapters, exercises and checks fit together, and the house style.

```bash
npm run verify
```

```bash
npm run book:build
```

CI runs both on every push.
