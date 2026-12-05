---
chapter: 25
---

# Rolling stock for others

::: mission
Two neighbouring railways sell Northern Heights tickets, and both want the fares library: Edgware, whose ticket machines run an old Node program that uses `require()`, and High Barnet, whose new site is TypeScript and ES modules. A library on npm is rolling stock that runs on other people's lines. It has to fit their track, and arrive with everything it needs, and nothing it does not.

**You will learn:** how building a library differs from building an app, what `vp pack` builds, ES modules and CommonJS, type declarations, what a `package.json` `exports` map is, which dependencies a library bundles, and how to check a package before it is published.

**You will catch:** an `exports` map that points at files the build never writes.
:::

## A library is not an app

Everything you have built with `vp build` so far was an **app**: an `index.html`, with all its code bundled, minified and hashed, for a browser. A **library** is code for other code:

| | App | Library |
|---|---|---|
| Entry | `index.html` | `src/index.ts` |
| Dependencies | Bundled in | Imported from the user's `node_modules` |
| File names | Hashed, for caching | Fixed, because `package.json` names them |
| Minified | Yes | Usually not: the user's build will minify |
| Types | Not needed | `.d.ts` files, for TypeScript users |
| Formats | One, for browsers | Whatever the users need |

Vite has a **library mode** (`build.lib`), which Chapter 29 comes back to, and which bundles everything unless told otherwise. Vite+ has a command made for libraries instead: **`vp pack`**, which runs **tsdown**, a library bundler built on Rolldown.

```text
$ npx vp pack
ℹ entry: src/index.ts
ℹ Build start
ℹ dist/index.mjs    0.47 kB │ gzip: 0.32 kB
ℹ dist/index.d.mts  0.25 kB │ gzip: 0.17 kB
✔ Build complete in 186ms
```

Out of the box, `vp pack` builds `src/index.ts` into `dist/`, as an ES module, for Node. The `pack` block in `vite.config.ts`, or options on the command line, change that.

## Formats

**ES modules** (`import` and `export`) are JavaScript's own module system, and what every current tool and runtime uses. **CommonJS** (`require()` and `module.exports`) is Node's older one, and plenty of code still uses it, Edgware's ticket machines included.

```ts
pack: {
  format: ['esm', 'cjs'],
},
```

`vp pack` writes each format with its own extension: `.mjs` for ES modules and `.cjs` for CommonJS. The extension says which module system a file uses, whatever the package's `"type"` says, so Node never has to guess. `format` also takes `'iife'` and `'umd'`, for a `<script>` tag, and `platform` (`'node'`, `'browser'` or `'neutral'`) says where the code will run.

Today a new library can often be ES modules only: Node 22 can `require()` an ES module. A library whose users include older code should ship both.

## Types

A TypeScript user of the library needs its types. They are not in the JavaScript, so a library ships **declaration files** beside it: `index.d.mts` describes `index.mjs`, and `index.d.cts` describes `index.cjs`.

```ts
pack: {
  dts: true,
},
```

`vp pack` also writes them when the `tsconfig.json` has `"declaration": true`. With `"isolatedDeclarations": true` as well, it writes them with Oxc, very quickly, which needs every exported function to say what it returns. Without it, it uses the TypeScript compiler, which has to be installed.

## The exports map

A user writes `import { priceFor } from '@northern-heights/fares'`. The package's `package.json` says which file that is, in its **`exports`** map:

```json
{
  "exports": {
    ".": {
      "import": "./dist/index.mjs",
      "require": "./dist/index.cjs"
    },
    "./package.json": "./package.json"
  },
  "main": "./dist/index.cjs",
  "module": "./dist/index.mjs",
  "types": "./dist/index.d.cts"
}
```

- **`"."`** is the package itself. Other keys are **subpaths**, such as `@northern-heights/fares/zones`.
- **`import`** and **`require`** are **conditions**: which file to use, depending on how it was asked for. Others include `types`, `browser`, `node` and `default`.
- **Anything not in the map cannot be imported.** `@northern-heights/fares/dist/zones.mjs` fails, because the map does not list it, which is how a library keeps its internals private. That is what blocked the deep import in Chapter 24.
- **`main`, `module` and `types`** are older fields, for tools that do not read `exports`.

The map names files, by hand, that a build writes. Every path in it has to match the build, exactly, and nothing checks that by default. `exports: true` in the `pack` block writes the map from what was built, every time.

## Exercise: Rolling stock

```bash
npm run next
```

<Track ex="25.1" />

Build the fares library for both railways, with types, and an `exports` map that matches. The check runs `vp pack` on a copy, then uses the library from another folder, by its name, with `import` and with `require()`.

## What a library bundles

`vp pack` decides what to bundle from `package.json`:

| Listed in | Bundled? | Because |
|---|---|---|
| `dependencies` | No: the output imports it | The user's package manager installs it |
| `peerDependencies` | No: the output imports it | The user's project provides it, as with a framework such as React |
| `devDependencies` | **Yes** | It is only for building the library, so the user will not have it |
| Not listed | Yes | |

So a package listed in the wrong place changes the build. A runtime dependency left in `devDependencies` is copied into the library, whole, and the library is suddenly 75 kB. Every user with their own copy of it now has two, and a security fix to it will not reach the library until the library is rebuilt.

## Exercise: Dependencies

<Track ex="25.2" />

The departures library is 75 kB, for one function. Find out why, and fix it.

::: details Reference solutions (try first)
<<< @/../solutions/ch25/e01-pack/vite.config.ts

<<< @/../solutions/ch25/e02-dependencies/package.json
:::

## Checking a package

A library is used by code you will never see, so it is worth checking the package as its users will get it:

- **`npm pack --dry-run`** lists the files that would be published. `"files": ["dist"]` in `package.json` keeps everything else out.
- **publint** checks a `package.json` against the files it would publish: missing files, wrong formats for a condition, fields in the wrong order. `vp pack --publint`, or `pack: { publint: true }`, runs it after every build, and fails the build on an error. It is not bundled with Vite+: install `publint` as a devDependency.
- **Are the Types Wrong?** (`--attw`, with `@arethetypeswrong/core` installed) checks that TypeScript resolves the types the way it resolves the code, under each of its module settings. It only warns.

<Quiz id="q-25-1">

A library lists `react` in `devDependencies` and in `peerDependencies`. What does `vp pack` do with `import { useState } from 'react'`?

- [x] Leaves it as an import, because `react` is a peer dependency
  - Peer dependencies are always external. Listing a peer in `devDependencies` as well is normal: it installs React for the library's own tests.
- [ ] Bundles React, because it is in `devDependencies`
  - Only packages that are in `devDependencies` and nowhere else are bundled.
- [ ] Fails, because a package cannot be in both
  - It can, and for a peer dependency it usually is.

</Quiz>

## Patch review: fares 2.1.0

::: porter
I have moved the fares library from Vite's library mode to `vp pack`, which is faster and writes better type declarations. The `package.json` is unchanged, so nothing changes for the railways that use it. The build passes, and I have published 2.1.0.
:::

High Barnet upgraded the next morning, and their site would not start:

```text
Error [ERR_MODULE_NOT_FOUND]: Cannot find module '…/node_modules/@northern-heights/fares/dist/index.js'
```

Their type check had failed too: `Could not find a declaration file for module '@northern-heights/fares'`. Edgware, who use `require()`, noticed nothing.

Here is the `package.json` PORTER kept.

<Review id="r-25" flaw="9,10,13,14" nudge="Which files does vp pack write? Which files does this map name?">

```json:line-numbers
{
  "name": "@northern-heights/fares",
  "version": "2.1.0",
  "description": "Fares for the Northern Heights Line and its neighbours.",
  "files": [
    "dist"
  ],
  "type": "module",
  "main": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "import": "./dist/index.js",
      "require": "./dist/index.cjs"
    }
  },
  "scripts": {
    "build": "vp pack"
  }
}
```

<div class="verdict">

**Lines 9, 10, 13 and 14 name files that `vp pack` does not write.** Vite's library mode wrote `dist/index.js` and `dist/index.d.ts`. `vp pack` writes `dist/index.mjs`, `dist/index.cjs`, `dist/index.d.mts` and `dist/index.d.cts`. "The `package.json` is unchanged" was exactly the problem: the build changed, and the map that describes it did not.

- **`import`** (line 14) points at `index.js`, which does not exist: every ES module user fails to start.
- **`types`** (lines 10 and 13) points at `index.d.ts`, which does not exist, so TypeScript finds no types for the package. With `strict`, that is an error. Without it, the package is silently `any`, and every check on the library's arguments stops.
- **`require`** (line 15) happens to be right, because the old build also called its CommonJS file `index.cjs`. That is why Edgware noticed nothing.

And nothing failed before publishing, because nothing looked. `vp pack` builds what its config says, and does not read the map:

```text
✔ Build complete in 51ms
```

publint reads it:

```text
error: [publint] pkg.exports["."].types is ./dist/index.d.ts but the file does not exist.
error: [publint] pkg.exports["."].import is ./dist/index.js but the file does not exist.
error: [publint] pkg.main is ./dist/index.js but the file does not exist.
error: [publint] pkg.types is ./dist/index.d.ts but the file does not exist.
```

The fix is to stop writing the map by hand, and to check the package on every build:

```ts
pack: {
  format: ['esm', 'cjs'],
  dts: true,
  exports: true,
  publint: true,
},
```

`exports: true` writes the map, `main`, `module` and `types` from what was built. `publint: true` would have caught the old map, and will catch the next one, whoever writes it. A test that imports the package by its name, from its built output, as the check for this exercise does, catches what neither of them can: a package that resolves, and does not work.

</div>
</Review>

```bash
npm run check 25.3
```

<Track ex="25.3" />

The check runs `vp pack` on a copy, checks every path `package.json` names, and uses the library by name with `import` and `require()`.

::: details Reference solution (try first)
<<< @/../solutions/ch25/e03-porter-exports/vite.config.ts
:::

## Logbook

::: logbook
<!-- #region logbook -->
- **A library leaves its dependencies to its users.** `vp pack` keeps `dependencies` and `peerDependencies` as imports, and bundles `devDependencies`.
- **`.mjs` is an ES module and `.cjs` is CommonJS**, whatever the package's `"type"` says.
- **Ship type declarations**: `dts: true`, or `"declaration": true` in `tsconfig.json`.
- **Let the build write the `exports` map** (`exports: true`). A map written by hand drifts from the build.
- **Check the package before publishing:** `publint: true` fails the build on a path that does not exist.
- **Test a library through its name, from its built output**, the way its users will import it.
<!-- #endregion logbook -->
:::

## End of Part 5

That is the control room. One toolchain, one command and one config file: tests that run on the same Vitest everywhere, a check that fails on what matters, tasks that run in order and only when they need to, a monorepo whose packages are used the way their users use them, and libraries that fit other people's track. You have reviewed five more of PORTER's patches.

Part 6, **Other gauges**, starts with [Rendering at the station](/part6/ch26-rendering-at-the-station): the same code on different track, from server rendering to the volunteers' handbook.
