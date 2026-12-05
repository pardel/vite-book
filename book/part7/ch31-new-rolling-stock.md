---
chapter: 31
---

# New rolling stock

::: mission
Before opening day, everything the railway runs is moving to Vite 8. Most of it is already there. Two projects are not: the timetable widget that partner sites embed, last touched in 2023 on Vite 4, and the booking page, on Vite 5. Upgrading them is like bringing old carriages onto a re-laid line: most of it fits, some of it needs adapting, and the dangerous parts are the ones that look as if they fit.

**You will learn:** how to upgrade across several major versions, where to read what changed, three kinds of breaking change and how to find each, what changed between Vite 4 and Vite 8, a change in Vitest 5, and how typed configuration finds options that do nothing.

**You will catch:** a setting that Vite 8 ignores without a word, so that every booking, with the passenger's name, is written to the browser's console.
:::

## Versions and promises

Vite, Vitest and most of the tools in this course use **semantic versioning**. A version such as `8.4.1` is three numbers, and each makes a promise:

| Part | Changes when | Promise |
|---|---|---|
| **Major** (`8`) | Something that used to work may not | Read the migration guide before upgrading |
| **Minor** (`.4`) | New features | Nothing that worked stops working |
| **Patch** (`.1`) | Bug fixes | Nothing that worked stops working |

A range in `package.json` says which updates to accept: `"vite": "^8.4.1"` accepts any `8.x` from `8.4.1` on, and never `9`. So `npm install` and `npm update` do not cross a major version. You do that yourself, with `npm install -D vite@9` when it exists, and that is when to read. `npm outdated` lists each dependency's installed version, the newest its range accepts ("Wanted"), and the newest there is ("Latest").

## How to upgrade

1. **Start green.** Build, test and type-check before changing anything. An upgrade on top of a failing build mixes two sets of failures. Keep a copy of the old `dist/` (`cp -r dist dist-before`) to compare with later.
2. **Read what changed.** Vite's site has a **migration guide** for each major version (the "Migration from v7" page, and the ones before it for each version you skip), and every package has a changelog. When you skip versions, read every guide in between: the widget, going from 4 to 8, needs four.
3. **Upgrade one major at a time, if it is far behind.** Four majors at once is four sets of changes failing together. One at a time, each failure has one cause.
4. **Upgrade what goes together.** Plugins have majors of their own, which follow Vite's: `@vitejs/plugin-react`, `@vitejs/plugin-vue` and Vitest name the Vite versions they support in their `peerDependencies`. npm prints `ERESOLVE` when they disagree.
5. **Run everything, and read everything.** The build, the tests, the type check, the dev server. Read every warning: a warning in an upgrade is the migration guide pointing at your code.
6. **Compare the output.** `diff -r dist-before dist` after a build with the same settings. Some differences are expected (a new minifier writes different code). A file that is missing, or much bigger, is not.

## Three kinds of breaking change

| Kind | Example | How it shows itself |
|---|---|---|
| **Loud** | A removed function that your code imports | The build or the tests fail. The easiest kind. |
| **Warned** | An option that has been renamed | A warning on every run, which is easy to stop reading |
| **Silent** | An option that is now ignored, or a default that changed | Nothing. The build passes and does something different. |

The silent kind is why step 6 is there, and why the next section matters.

## Vite 4 to Vite 8

The biggest change is in Vite 8: **Rolldown** replaced both esbuild (which pre-bundled dependencies and transformed TypeScript) and Rollup (which bundled the build), and **Oxc** now transforms and minifies. Most configuration carried over, under new names:

| Was | Now | What Vite 8 does with the old one |
|---|---|---|
| `build.rollupOptions` | `build.rolldownOptions` | Accepts it, silently. It is an alias, marked deprecated in the types. |
| `optimizeDeps.esbuildOptions` | `optimizeDeps.rolldownOptions` | Translates some of it, with a warning |
| `esbuild` | `oxc` | Translates a few options (such as JSX settings), and ignores the rest, with no warning |
| `resolve.browserField: false` | `resolve.mainFields` without `'browser'` | **Ignores it**, with a warning |
| `build.polyfillModulePreload` | `build.modulePreload.polyfill` | Still honours it, with a warning |

Two other changes since Vite 4 are worth knowing about:

- **Node.** Vite 8 needs Node 20.19 or later, or 22.12 or later (its `engines` field says so). An old CI image is often the first thing to fail.
- **The default browser target** is `'baseline-widely-available'` (Chapter 6): Chrome and Edge 111, Firefox 114 and Safari 16.4, or newer. Vite 4's default was older. A page that still has to work on older browsers, as the widget does on partner sites, needs `build.target` set to say so.

The `resolve.browserField` row is the dangerous one in the widget. Its warning reads like advice about wording:

```text
`resolve.browserField` is set to false, but the option is removed in favour of the 'browser' string in `resolve.mainFields`. You may want to update `resolve.mainFields` to remove the 'browser' string and preserve the previous browser behaviour.
```

It means: **this setting does nothing now**. Packages' `"browser"` builds are back in use, which is what the widget turned off. A warning in an upgrade is not always about the future.

## Exercise: Read the warnings

```bash
npm run next
```

<Track ex="31.1" />

The widget builds on Vite 8, with five warnings, three of them different. Make the build silent, and keep every setting doing what it did on Vite 4. Vite exports its default list, as `defaultClientMainFields`, if you would rather not copy it.

The check builds the widget, reads everything Vite prints, and then asks Vite for the configuration it ended up with.

## Vitest 5

Vitest's majors follow Vite's, and it has breaking changes of its own. One in Vitest 5 changes how tests that use stand-ins (Chapter 13) behave: **`clearMocks` is now `true` by default**. Before each test, every `vi.fn()` forgets the calls it has seen.

Tests that relied on the old behaviour fail with numbers that look like nonsense:

```text
AssertionError: expected "vi.fn()" to be called 4 times, but got 2 times
```

The tempting fix is `clearMocks: false`, the old default, and it works. `vp migrate` (Chapter 21) adds exactly that, so that an upgrade does not break anybody's tests. But a test that only passes because an earlier test called the same stand-in depends on the earlier test, and on the order they run in: run it on its own (`-t` with its name), or with `--sequence.shuffle`, as Chapter 13 did, and it fails. Vitest 5 did not break those tests. It showed which ones were never independent.

## Exercise: Cleared between tests

<Track ex="31.2" />

The station announcer's tests were written for Vitest 4. Two of them fail on Vitest 5. Fix the tests so that they pass whether `clearMocks` is on or off, without weakening what they check.

::: details Reference solutions (try first)
<<< @/../solutions/ch31/e01-warnings/vite.config.ts

<<< @/../solutions/ch31/e02-cleared/src/announce.test.ts
:::

## Types know what has gone

A JavaScript config file accepts anything. A TypeScript one is checked against the types of the version you have installed, and Vite 8's types describe Vite 8: an option that no longer exists is an error, and one that is on its way out is marked `@deprecated`.

`vite.config.ts` is only checked if a `tsconfig.json` includes it. Many projects have a second one for it, `tsconfig.node.json`, as Vite's React template does, and `vp check` with `typeCheck` (Chapter 22) checks it with the rest. Oxlint's `typescript/no-deprecated` rule, with `typeAware`, reports the deprecated ones:

```text
$ npx vp lint --type-aware --type-check -D typescript/no-deprecated vite.config.ts
  x typescript(TS2769): No overload matches this call.
  |   The last overload gave the following error.
  |     Object literal may only specify known properties, and 'browserField' does not exist in type 'AllResolveOptions'.
   ,-[vite.config.ts:5:5]
 4 |   resolve: {
 5 |     browserField: false,
   :     ^^^^^^^^^^^^
 6 |   },
   `----

  x typescript(no-deprecated): `polyfillModulePreload` is deprecated. use `modulePreload.polyfill` instead
   ,-[vite.config.ts:8:5]
 7 |   build: {
 8 |     polyfillModulePreload: false,
   :     ^^^^^^^^^^^^^^^^^^^^^
 9 |   },
   `----
```

That makes the type check part of an upgrade, and the best tool there is for the silent kind of change: it reads every option, which nobody reading a migration guide does.

<Quiz id="q-31-1">

A project is on Vite 5, with `"vite": "^5.4.0"` in `package.json`. Someone runs `npm update`. Which version of Vite do they get?

- [x] The newest 5.x
  - `^5.4.0` accepts any version from 5.4.0 up to, but not including, 6.0.0. Crossing a major version is always a choice: `npm install -D vite@8`.
- [ ] The newest Vite, 8.x
  - That would cross three majors, and their breaking changes, without anyone choosing to. Ranges with `^` never do.
- [ ] Exactly 5.4.0, because that is what `package.json` says
  - That is what `"5.4.0"`, without the `^`, would mean. `^` accepts newer minor and patch versions.

</Quiz>

## Patch review: three major versions

::: porter
I have upgraded the booking page from Vite 5 to Vite 8. `npm install`, one build, and there are no warnings at all, so the config needed no changes. The page works in the browser, and the tests pass.
:::

The booking page writes a line to the console for every booking, for debugging. The build was set up, two years ago, to remove those lines. Here is the config PORTER kept.

<Review id="r-31" flaw="7" nudge="Which program did this block configure in Vite 5? Which program builds the page in Vite 8?">

```ts:line-numbers
import { defineConfig } from 'vite'

// Upgraded from Vite 5 to Vite 8.
export default defineConfig({
  esbuild: {
    // Debugging output never reaches passengers' browsers.
    drop: ['console', 'debugger'],
  },
  build: {
    target: 'es2022',
  },
})
```

<div class="verdict">

**Line 7 does nothing in Vite 8.** `esbuild.drop` was an instruction to esbuild, which Vite 5 used to transform every file. Vite 8 transforms with Oxc and builds with Rolldown, translates a few of the old `esbuild` options to Oxc, and ignores the rest, `drop` among them, without a warning. So since the upgrade, every passenger's browser has had this in its console:

```text
booking confirmed {ref: 'LK-MBX3J0QZ', name: 'Agnes Pellow', seats: 2}
```

Anyone at a shared ticket-office computer, or a browser extension, can read it.

"No warnings, so no changes" was the mistake. No warning is the absence of one kind of evidence, and the silent kind of breaking change gives none. Two things would have caught it:

- **The type check.** Vite 8's types do not know `drop`, so `vite.config.ts` fails to type-check:

  ```text
  x typescript(TS2769): No overload matches this call.
  |   The last overload gave the following error.
  |     Object literal may only specify known properties, and 'drop' does not exist in type 'ESBuildOptions'.
   ,-[vite.config.ts:7:5]
 6 |     // Debugging output never reaches passengers' browsers.
 7 |     drop: ['console', 'debugger'],
   :     ^^^^
  ```

- **Comparing the output.** `grep -r "console.log" dist/` before and after the upgrade: nothing before, one line after.

The fix uses Rolldown, which builds the page now. Telling it that `console.log` calls have no effect lets it remove them, as it removes any code whose result is unused:

```ts
build: {
  target: 'es2022',
  rolldownOptions: {
    treeshake: { manualPureFunctions: ['console.log'] },
  },
},
```

That keeps `console.error` and `console.warn`, which are worth having when something really fails. To drop every `console` call instead, as `drop: ['console']` did, the minifier has an option: `build.rolldownOptions.output.minify.compress.dropConsole`. And `debugger` statements need nothing: the minifier removes them by default.

Then delete the `esbuild` block, so that the next person does not trust it either.

</div>
</Review>

```bash
npm run check 31.3
```

<Track ex="31.3" />

The check builds the page and searches the script, then type-checks `vite.config.ts` against Vite 8.

::: details Reference solution (try first)
<<< @/../solutions/ch31/e03-porter-drop/vite.config.ts
:::

## Logbook

::: logbook
<!-- #region logbook -->
- **A major version is a promise to read.** `^` ranges never cross one: you do, deliberately.
- **Start green, read every migration guide in between, and go one major at a time** when you are far behind.
- **Read every warning an upgrade prints.** Some mean "renamed"; some mean "ignored".
- **The silent changes are the dangerous ones.** Compare `dist/` before and after.
- **Type-check `vite.config.ts`.** Vite's types know which options are gone, and which are going.
- **A test should not depend on what earlier tests did.** Make each stand-in inside the test that uses it.
<!-- #endregion logbook -->
:::

Next: [Audit 3: the whole line](/part7/ch32-audit-whole-line), where the railway's whole monorepo is reviewed before opening day, with every tool in the course.
