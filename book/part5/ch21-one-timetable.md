---
chapter: 21
---

# One timetable

::: mission
The railway's projects each have six configuration files. `vite.config.ts` for the site, `vitest.config.ts` for the tests, `eslint.config.js` and `.prettierrc` for the code's style, a `lint-staged` block and a `.husky` folder for the checks before a commit. Each tool has its own version, its own release notes, and its own idea of where the project's files are. When Edie upgraded Vite in March, the tests broke, because the test runner had its own copy.

Part 5 is about **Vite+**: one toolchain, from the team that makes Vite, Vitest, Rolldown and Oxc, with one command and one configuration file.

**You will learn:** what Vite+ is and which tools it brings, the `vp` command, how `vite.config.ts` configures the tests, the formatter and the linter as well as the site, and what `vp migrate` changes in a project, and what it leaves behind.

**You will catch:** a migrated project that still installs its own Vitest, so that `vp test` and `npm test` run different versions.
:::

## One package, one command

**Vite+** is an npm package, `vite-plus`, with a command called `vp`. Installing it installs a set of tools whose versions have been tested together:

```text
$ npx vp --version
vp v1.9.0

Local vite-plus:
  vite-plus  v1.9.0

Tools:
  vite      v8.4.0
  rolldown  v1.3.4
  vitest    v5.1.2
  oxfmt     v0.81.0
  oxlint    v1.96.0
  tsrs      v7.1.0-beta.tsrs7
  tsdown    v0.23.8
```

| Tool | What it does | Chapter |
|---|---|---|
| Vite and Rolldown | The dev server and the build | The whole course |
| Vitest | Tests | Part 3 |
| Oxlint | Finds likely bugs in code (a **linter**), like ESLint, written in Rust | 22 |
| Oxfmt | Lays code out consistently (a **formatter**), like Prettier | 22 |
| tsrs | Checks TypeScript's types, without `tsc` | 22 |
| Vite Task | Runs a project's tasks, in order, and caches what they produce | 23 and 24 |
| tsdown | Builds libraries for npm | 25 |

Vite+ is open source under the MIT licence, like Vite. Its Vite is published as `@voidzero-dev/vite-plus-core`, and it is the same Vite as the `vite` package, released with the rest of the toolchain. It is 8.4.0 here, one patch behind the 8.4.1 that the rest of this course uses.

### The commands

| Command | Does |
|---|---|
| `vp create` | Starts a project from a template |
| `vp dev`, `vp build`, `vp preview` | What `vite`, `vite build` and `vite preview` do |
| `vp test` | Runs the tests **once**. `vp test watch` keeps watching |
| `vp check` | Formats, lints and type-checks (Chapter 22) |
| `vp lint`, `vp fmt` | One of those at a time |
| `vp run <task>` | Runs a task or a `package.json` script (Chapter 23). `vpr` is short for it |
| `vp pack` | Builds a library (Chapter 25) |
| `vp install` | Installs dependencies with the project's package manager |
| `vp migrate` | Moves an existing project to Vite+ |

Most options are passed on to the tool underneath: `vp test --coverage` is Vitest's `--coverage`, and `vp lint --deny-warnings` is Oxlint's.

::: warning vp test runs once
`vitest` on its own watches. `vp test` runs the tests once and exits, which is what CI wants and what a person at a terminal usually does not. Use `vp test watch` while you work. A `package.json` script that said `"test": "vitest"` behaves differently as `"test": "vp test"`.
:::

## Starting a project

`vp create` starts a project from a template:

```bash
npx vp create vite:application
```

The built-in templates are `vite:application`, `vite:library` and `vite:monorepo`. `vp create` also runs other templates: `vue`, `svelte`, `react-router` and `nuxt` start those frameworks' own templates, `vite` is `create-vite`, and `vp create --list` shows the rest. After any template, Vite+ adds its configuration, installs dependencies and formats the code.

The application template's `package.json` is worth reading:

```json
{
  "scripts": {
    "dev": "vp dev",
    "build": "tsc && vp build",
    "preview": "vp preview",
    "prepare": "vp config"
  },
  "devDependencies": {
    "typescript": "~7.0.2",
    "vite": "npm:@voidzero-dev/vite-plus-core@8.4.0",
    "vite-plus": "1.9.0"
  },
  "overrides": {
    "vite": "npm:@voidzero-dev/vite-plus-core@8.4.0"
  }
}
```

- **`vite-plus`** is the toolchain.
- **`vite`** is an **alias**: the package called `vite` in `node_modules` is Vite+'s Vite. Plugins import `vite` (Part 4's did), and the alias means they get the same Vite that `vp` runs.
- **`overrides`** does the same for packages that depend on `vite` themselves, so that the project has one Vite, not two.
- **There is no `vitest`.** Vitest comes with `vite-plus`. Remember that.
- **`prepare: vp config`** sets up Vite+'s Git hooks when the project is installed: a check before each commit, configured in the `staged` block.

## One config file

`defineConfig` comes from `vite-plus` instead of `vite`, and it knows a block for each tool:

```ts
import { defineConfig } from 'vite-plus'

export default defineConfig({
  // Vite, as before
  base: '/journeys/',
  server: { port: 5173 },

  // Vitest: what vitest.config.ts used to say
  test: { environment: 'jsdom' },

  // Oxfmt: what .prettierrc used to say
  fmt: { semi: false, singleQuote: true },

  // Oxlint: what eslint.config.js used to say
  lint: { rules: { eqeqeq: 'error' } },

  // Vite Task, Chapter 23
  run: {},

  // tsdown, Chapter 25
  pack: {},

  // the pre-commit check: lint-staged's settings
  staged: { '*': 'vp check --fix' },
})
```

Every tool reads the same file, so the test runner sees the site's `resolve.alias` and plugins (Chapter 11's reason for keeping tests in `vite.config.ts`), the linter and the formatter agree about which files are the project's, and there is one place to look.

Tests import from `vite-plus/test`, which is Vitest's API:

```ts
import { describe, expect, test, vi } from 'vite-plus/test'
```

## Exercise: One config

```bash
npm run next
```

<Track ex="21.1" />

The journey planner has a `vitest.config.ts` and a `.prettierrc`. Make `vite.config.ts` its only configuration file, and its scripts use `vp`.

Vite+ is installed in the course folder, so in any exercise folder you can run `npx vp test`, `npx vp fmt --check` or `npx vp check`, as you would in a project of your own. The check does the same, on a copy of the folder.

::: details Reference solution (try first)
<<< @/../solutions/ch21/e01-one-config/vite.config.ts

<<< @/../solutions/ch21/e01-one-config/package.json

Then delete `vitest.config.ts` and `.prettierrc`.
:::

## Moving a project: `vp migrate`

Most projects already exist. `vp migrate`, in a project's folder, moves it to Vite+:

```text
$ npx vp migrate
• Prettier configuration detected. Auto-migrating to Oxfmt...
◇ Migrated . to Vite+ 1.9.0
• 3 config updates applied, 3 files had imports rewritten
• ESLint rules migrated to Oxlint
• Prettier migrated to Oxfmt
! Warnings:
  - Skipped 2 rules:
      - no-dupe-args: Superseded by strict mode.
      - no-octal: Superseded by strict mode.
```

What it changes:

- **Dependencies**: removes `vite`, `vitest`, `eslint`, `prettier` and their plugins, and adds `vite-plus` and the `vite` alias.
- **Scripts**: `vite` becomes `vp dev`, `vitest` becomes `vp test`, `eslint .` becomes `vp lint .`, `prettier --write .` becomes `vp fmt .`.
- **Config**: ESLint's rules become a `lint` block, Prettier's settings an `fmt` block, and `lint-staged` a `staged` block, all in `vite.config.ts`.
- **Imports**: `from 'vitest'` becomes `from 'vite-plus/test'`.

What it leaves:

- **`vitest.config.ts`**: it is rewritten to import from `vite-plus`, and it is kept. While it exists, `vp test` reads it, and the `test` block in `vite.config.ts` is ignored. Merge it by hand, as in the exercise, and delete it.
- **Husky**: `! Detected Husky — leaving its hooks, configuration, and dependencies unchanged.` Your old pre-commit hook keeps running until you move it to `staged`.
- **Packages nothing uses any more**, such as ESLint's `globals`.
- **ESLint's browser globals** are written out in full, which can make `vite.config.ts` a thousand lines long. That is correct, and worth tidying.

Run your tests, `vp check` and a build after a migration, and read the diff. A migration is a large change made by a tool, and it should be reviewed like one.

<Quiz id="q-21-1">

After `vp migrate`, a team changes `test.include` in `vite.config.ts` to add a new folder of tests. `vp test` does not run them, and no error says why. What is the likely cause?

- [ ] `vp test` only runs files that end in `.test.ts`
  - It runs whatever `include` matches. The question is which `include` it is reading.
- [x] The migration kept `vitest.config.ts`, and `vp test` reads that instead
  - While a `vitest.config.ts` exists, it is the test configuration, and the `test` block in `vite.config.ts` is ignored. Merge it, and delete the file.
- [ ] The new tests import from `vitest` instead of `vite-plus/test`
  - Under `vp test` both work: Vite+ points `vitest` imports at its own Vitest. The linter in a Vite+ project asks for `vite-plus/test`, but it would say so.

</Quiz>

## Patch review: the fares calculator

::: porter
I have migrated the fares calculator to Vite+. I kept Vitest pinned at 4.1.12, because the tests were written for it and I did not want to change two things at once. CI runs `npm test`, as before. I ran `vp test` on my machine and all four tests pass.
:::

Two weeks later, CI went red on a change that had nothing to do with tests:

```text
⎯⎯⎯⎯⎯⎯⎯ Startup Error ⎯⎯⎯⎯⎯⎯⎯⎯
TypeError: Cannot read properties of undefined (reading 'cacheDir')
  plugin: 'vite-plus:vitest-cache-paths',
  hook: 'configureVitest'
```

On every developer's machine, `vp test` still passed.

Here is PORTER's `package.json`. The problem is in more than one line.

<Review id="r-21" flaw="8,9,12,15" nudge="Which Vitest does vp test run? Which one does the vitest command in a script run?">

```json:line-numbers
{
  "name": "northern-heights-fares",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vp dev",
    "build": "vp build",
    "test": "vitest run",
    "coverage": "vitest run --coverage"
  },
  "devDependencies": {
    "@vitest/coverage-v8": "4.1.12",
    "vite": "npm:@voidzero-dev/vite-plus-core@8.4.0",
    "vite-plus": "1.9.0",
    "vitest": "4.1.12"
  },
  "overrides": {
    "vite": "npm:@voidzero-dev/vite-plus-core@8.4.0"
  }
}
```

<div class="verdict">

**Lines 15 and 12 install a second Vitest, and lines 8 and 9 run it.** There are now two copies of Vitest in `node_modules`: 5.1.2, which `vite-plus` depends on, and 4.1.12, which PORTER asked for.

- **`vp test` runs Vitest 5.1.2**, whatever else is installed. Vite+ even points imports of `vitest` in the tests at its own copy, so that a test file and the runner never disagree. That is why every developer's tests passed, and why "I ran `vp test`" proved nothing about the pin. The pin never applied.
- **`npm test` runs the script, and the script runs the `vitest` command**, which is 4.1.12. It loads `vite.config.ts`, which loads Vite+'s plugins, which were written for Vitest 5, and it fails on start.
- **`@vitest/coverage-v8` 4.1.12** is a third mismatch. Vite+ refuses it outright: `vite-plus bundles vitest@5.1.2, but @vitest/coverage-v8@4.1.12 is installed. A coverage provider must match the test runner version.` Coverage providers are not bundled, so the project installs one, at exactly the bundled version.

npm would not install this `package.json` at all without `--legacy-peer-deps` (`npm error ERESOLVE could not resolve … peer vitest@"5.1.2" from @vitest/browser@5.1.2`). pnpm installs it with a warning, which is how a second copy gets in. "I did not want to change two things at once" was sensible, and a migration to Vite+ is already the change to Vitest 5: the honest version of it is to run the tests on 5.1.2 and fix what fails.

```json
"scripts": {
  "test": "vp test",
  "coverage": "vp test --coverage"
},
"devDependencies": {
  "@vitest/coverage-v8": "5.1.2",
  "vite": "npm:@voidzero-dev/vite-plus-core@8.4.0",
  "vite-plus": "1.9.0"
}
```

And in the tests, `import … from 'vite-plus/test'`, which the project's own lint rule already asks for. `npx vp --version` says which Vitest a project has. `npm ls vitest` says how many.

</div>
</Review>

```bash
npm run check 21.2
```

<Track ex="21.2" />

The check reads `package.json` and the test files, runs `vp check`, and runs the test and coverage scripts the way CI would.

::: details Reference solution (try first)
<<< @/../solutions/ch21/e02-porter-two-vitests/package.json

<<< @/../solutions/ch21/e02-porter-two-vitests/src/fares.spec.ts
:::

## Logbook

::: logbook
<!-- #region logbook -->
- **Vite+ is one package, `vite-plus`, and one command, `vp`.** Its tools are released and tested together: `npx vp --version` lists them.
- **`defineConfig` from `vite-plus` configures every tool:** `test`, `fmt`, `lint`, `run`, `pack` and `staged` beside Vite's own options.
- **`vp test` runs once.** `vp test watch` watches.
- **A Vite+ project installs no Vitest of its own.** Scripts say `vp test`, tests import from `vite-plus/test`, and `@vitest/*` add-ons match the bundled version exactly.
- **`vp migrate` keeps `vitest.config.ts`, and it wins.** Merge it into `vite.config.ts` and delete it.
- **Review a migration like any large change:** run the tests, `vp check` and a build, and read the diff.
<!-- #endregion logbook -->
:::

Next: [Inspection](/part5/ch22-inspection), where `vp check` looks at the railway's code, and PORTER makes it pass.
