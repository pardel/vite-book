---
chapter: 24
---

# The network

::: mission
The railway has a website, a handbook, a fares library that two neighbouring railways also use, and a departure board for the station screens. They live in four repositories. When the fares change, Edie changes the library, publishes it, then updates the website to use the new version, then the board, and some weeks she forgets one. They should be one repository, built and tested together: one network, not four branch lines.

**You will learn:** what a monorepo and a workspace are, how packages in a workspace depend on each other, how `vp run` runs tasks across every package in the right order, and what a fresh clone of a monorepo needs before it can be checked.

**You will catch:** a site that imports a shared package from its source folder, so that the package as published is never tested by anything.
:::

## One repository, many packages

A **monorepo** is one repository with several projects in it. Each project is a **package**, with its own `package.json`, and the repository's root says where they are. That root and its packages are a **workspace**:

```text
northern-heights-network/
├── package.json            the root: scripts for the whole network
├── pnpm-workspace.yaml     where the packages are
├── vite.config.ts          settings every package shares
├── apps/
│   └── site/               @northern-heights/site: the website
│       ├── package.json
│       └── src/main.ts
└── packages/
    └── fares/              @northern-heights/fares: the fares library
        ├── package.json
        └── src/index.ts
```

By convention, `apps/` holds things that are deployed and `packages/` holds things other packages use. `npx vp create vite:monorepo` makes this layout, with **pnpm** as the package manager, and this chapter uses it too. npm, Yarn and Bun have workspaces as well, declared in the root `package.json`.

`pnpm-workspace.yaml` lists the package folders:

```yaml
packages:
  - apps/*
  - packages/*
```

A package uses another by depending on it, with the **`workspace:`** protocol:

```json
{
  "name": "@northern-heights/site",
  "dependencies": {
    "@northern-heights/fares": "workspace:*"
  }
}
```

`workspace:*` means "the copy in this repository, whatever its version". `vp install` (or `pnpm install`) links it into the site's `node_modules`, so `import { priceFor } from '@northern-heights/fares'` finds the folder next door. When the library is published to npm, pnpm replaces `workspace:*` with its real version number.

The dependency also tells `vp run` the order to build things in. Without it, nothing knows the site needs the library.

### Configuration

The root `vite.config.ts` holds what every package shares: formatting, lint rules, type checking. `vp check` at the root checks every package. A package can have a `vite.config.ts` of its own, for its own build: the site's Vite settings, the library's `pack` block.

## Running tasks across the network

`vp run` can run a task in many packages at once:

| Command | Runs |
|---|---|
| `vp run -r build` | `build` in every package that has one |
| `vp run --filter @northern-heights/site build` | in one package, by name (or `./apps/site`, by folder) |
| `vp run --filter '@northern-heights/site...' build` | in the site, and everything it depends on |
| `vp run -t @northern-heights/site#build` | the same: the site's build and its dependencies' |
| `vp run @northern-heights/fares#test` | one package's task, from anywhere |

`-r` runs packages in **dependency order**: the library before the site, because the site depends on it. Packages that do not depend on each other run at the same time, four at a time unless `--concurrency-limit` says otherwise. `--log labeled` puts each line's package in front of it.

```text
$ npx vp run -r build
~/packages/fares$ vp pack
ℹ dist/index.mjs    0.47 kB │ gzip: 0.32 kB
ℹ dist/index.d.mts  0.25 kB │ gzip: 0.17 kB
✔ Build complete in 238ms

~/apps/site$ vp build
✓ built in 58ms

---
vp run: 2/2 successful.
```

A task can depend on another package's task: `dependsOn: ['@northern-heights/fares#build']`.

With caching on (`run: { cache: true }` in the root config, as the monorepo template has), a change to the library's source rebuilds the library, and then the site, because the site's build read the library's `dist/`, and it changed:

```text
~/packages/fares$ vp pack ○ cache miss: 'packages/fares/src/price.ts' modified, executing
~/apps/site$ vp build ○ cache miss: 'packages/fares/dist/index.mjs' modified, executing
```

A change to the site alone replays the library from the cache. That is the four-repositories problem, solved: one change, one command, and only the work the change needs.

::: warning A filter that matches nothing
`vp run --filter @northern-heights/sight build` prints `No packages matched the filter` and **exits 0**. In CI, a typo in a filter is a green build that built nothing. Add `--fail-if-no-match`.
:::

## Exercise: The network

```bash
npm run next
```

<Track ex="24.1" />

The site and the fares library are in one folder, and do not know about each other yet. Make the folder a workspace, and make the site depend on the library. Then, in the exercise folder:

```bash
npx vp install
npx vp run -r build
```

`vp install` uses pnpm (Vite+ downloads it if you do not have it), and only links the two packages: nothing else is downloaded. The check does the same linking on a copy of your folder, without the network.

## A fresh clone

The library is published as built code: its `package.json` says that `@northern-heights/fares` is `./dist/index.mjs`, with types in `./dist/index.d.mts`. The site imports it by name, so the site's build, and its type check, read the library's `dist/`.

On a fresh clone there is no `dist/`. Until the library is built, the site cannot be built or type-checked:

```text
x typescript(TS2307): Cannot find module '@northern-heights/fares' or its corresponding type declarations.
   ,-[apps/site/src/main.ts:1:26]
 1 | import { priceFor } from '@northern-heights/fares'
```

On a developer's machine, `dist/` is usually there from last time, so this is a problem that only CI, and new colleagues, ever see. The order of a monorepo's scripts has to work from nothing.

## Exercise: Ready on a fresh clone

<Track ex="24.2" />

The root's `ready` script is what CI runs, and what anyone should run before pushing. It fails on a fresh clone. Make it pass, without losing any of what it does.

::: details Reference solutions (try first)
<<< @/../solutions/ch24/e01-workspace/pnpm-workspace.yaml

<<< @/../solutions/ch24/e01-workspace/apps/site/package.json

<<< @/../solutions/ch24/e02-ready/package.json
:::

<Quiz id="q-24-1">

CI runs `vp run --filter @northern-heights/site build`. The fares library has changed, and the site's build uses its old version. Why?

- [ ] `--filter` never builds dependencies
  - It builds what it selects. The question is what it selected.
- [x] The filter selected only the site. `'@northern-heights/site...'`, or `-t @northern-heights/site#build`, selects the site and what it depends on
  - Without the `...`, the library is not built, and the site's build reads whatever `dist/` is already there, from the cache or from a previous step.
- [ ] The site's `package.json` should name a version, not `workspace:*`
  - `workspace:*` always means the copy in the repository. The problem is that nobody built it.

</Quiz>

## Patch review: the fares page

::: porter
The site's fares page was failing on fresh clones, because the fares library has to be built before the site can import it. I have changed the import to use the library's source directly, so the site no longer depends on a build step. It builds, type-checks and passes `vp check` from a fresh clone, with no `dist/` at all.
:::

PORTER's change shipped on a Tuesday. On Thursday, the Edgware Railway upgraded to `@northern-heights/fares` 1.4.0 from npm, and their ticket machines stopped selling tickets:

```text
SyntaxError: The requested module '@northern-heights/fares' does not provide an export named 'priceFor'
```

Nothing in the Northern Heights repository had failed.

Here is the site's `src/main.ts`. One line is the shortcut.

<Review id="r-24" flaw="1" nudge="Which code does this import load: the library as published, or something else?">

```ts:line-numbers
import { priceFor } from '../../../packages/fares/src/price'

const app = document.querySelector('#app')!
app.textContent = `Finsbury Park to Crouch End: £${(priceFor('FPK', 'CRE') / 100).toFixed(2)}`
```

<div class="verdict">

**Line 1 reaches into another package's folder.** It imports a source file from `packages/fares/src`, by its path on disk, so the site no longer uses the library at all: it uses one of the library's files. PORTER also removed the site's dependency on `@northern-heights/fares`, which it no longer needed.

That is why everything passed:

- **The build and the type check** read `price.ts` directly. No `dist/`, no `exports` map, no build order.
- **`vp check`** has no rule against it. An import through the package's name would have been stopped (`'./src/price.ts' is not exported … from package @northern-heights/fares`), because the `exports` map only allows what the library chooses to publish. A relative path goes around the map. Oxlint has `import/no-relative-parent-imports` (off by default), which bans every `../`, and is usually more than a project wants.

And that is why nothing noticed the real bug. The library's `src/index.ts`, its public entry point, said:

```ts
export { zoneOf } from './zones'
```

`priceFor` was never exported. The only thing in the repository that used `priceFor` was the site, and the site went around the front door. So the library was published, as built from `index.ts`, without the one function its users needed, and the first code to use it as published was someone else's.

A package in a monorepo should be used the way its users will use it: by name, through its `exports`, as built.

```json
"dependencies": {
  "@northern-heights/fares": "workspace:*"
}
```

```ts
import { priceFor } from '@northern-heights/fares'
```

```ts
// packages/fares/src/index.ts
export { priceFor } from './price'
export { zoneOf } from './zones'
```

PORTER's original problem was real, and its fix is the one from the last exercise: build the libraries first (`vp run -r build`, or `-t`), so that a fresh clone works without a shortcut.

Some teams do want apps to compile a library's source, for faster development: that is done by pointing the library's `exports` at its source, or with a custom export condition, so that every user of the package gets the same thing. The trouble here was not using source. It was that the site and the package's real users used different code.

</div>
</Review>

```bash
npm run check 24.3
```

<Track ex="24.3" />

The check reads the site's imports, runs `ready` on a fresh copy, and imports the library from its built `dist/`, as Edgware's ticket machines did.

::: details Reference solution (try first)
<<< @/../solutions/ch24/e03-porter-shortcut/apps/site/src/main.ts

<<< @/../solutions/ch24/e03-porter-shortcut/packages/fares/src/index.ts
:::

## Logbook

::: logbook
<!-- #region logbook -->
- **A workspace is a root and its packages.** `workspace:*` depends on the copy in the repository, and tells `vp run` what to build first.
- **`vp run -r` runs in dependency order.** `--filter 'pkg...'` and `-t pkg#task` include what a package depends on.
- **Add `--fail-if-no-match` to filters in CI.** A filter that matches nothing exits 0.
- **A monorepo's scripts must work from a fresh clone.** Build libraries before checking the apps that import their types.
- **Use a shared package by its name, as built.** A relative import into another package's folder tests code that nobody else gets.
- **Check what a library exports from its entry point**, not only that the code that uses it works.
<!-- #endregion logbook -->
:::

Next: [Rolling stock for others](/part5/ch25-rolling-stock), where the fares library is built properly for the railways that use it, and PORTER's `exports` map points at a file that does not exist.
