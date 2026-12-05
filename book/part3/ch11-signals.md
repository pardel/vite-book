---
chapter: 11
---

# Signals

::: mission
The railway's code now handles money. The fare calculator prices every ticket, the ticket office's refunds come out of the same code, and both are about to change: the ticketing company has new rules for the summer. Until now, every change in this course was checked by building the site and looking at it. A railway does not run that way. Before a train is allowed onto a section of line, a signal has to show that the section is clear. This part of the course builds the signals for the code.

**You will learn:** what Vitest is and why it suits a Vite project, how to write a test and choose what it checks, how to run tests once, in watch mode, or a few at a time, how to read a failure, and how the app and its tests share one config.

**You will catch:** a test file that never ran, and the bug it was there to catch.
:::

## Vitest

**Vitest** is a test runner built on Vite. It finds your test files, runs them, and reports which passed. What makes it different from other test runners is how it loads your code: through the same pipeline as the Vite dev server. TypeScript, `import.meta.env`, your aliases, your `define` values and your plugins all work in tests the way they work in the app, with no separate configuration.

You have been using it since Chapter 1. Every `npm run check` in this course runs a Vitest test from the `checks/` folder.

::: compare If you have used Jest
Jest runs code through its own transform, so a Vite project that uses Jest needs a second copy of its setup: `ts-jest` or Babel for TypeScript, `moduleNameMapper` for every alias, and stubs for `import.meta`. Vitest's API is close to Jest's on purpose (`describe`, `test`, `expect`, and most matchers have the same names), so most test files move across with new imports. The differences are what this part's patch reviews are about.
:::

## A first test

A test file is a module whose name ends in `.test.ts` (or `.spec.ts`, or the same for `.js`, `.tsx` and the rest). This is `src/fares.test.ts`:

```ts
import { describe, expect, test } from 'vitest'
import { singleFare } from './fares'

describe('singleFare', () => {
  test('Finsbury Park to Alexandra Palace is £4.44', () => {
    expect(singleFare('FPK', 'APL')).toBe(444)
  })

  test.todo('costs the same in either direction')
})
```

- **`test(name, fn)`** declares a test. It passes if `fn` finishes without throwing. `it` is another name for the same thing.
- **`expect(value)`** wraps a value, and a **matcher** checks it. `.toBe(444)` checks that the value is `444`, using `Object.is`. It throws if not, which fails the test.
- **`describe(name, fn)`** groups tests under a heading. The groups appear in the report, and in each failing test's name.
- **`test.todo(name)`** is a test you have not written yet. It is listed, but does not run.

The matchers you will use most:

| Matcher | Passes when |
|---|---|
| `toBe(x)` | the value is `x` (the same number, string, or the same object) |
| `toEqual(x)` | the value has the same contents as `x`, however deep |
| `toBeUndefined()`, `toBeNull()` | what it says |
| `toContain(x)` | an array has `x` in it, or a string has `x` in it |
| `toThrow(ErrorType)` | a function throws, optionally a given type of error |

`toBe` compares objects by identity, so two arrays with the same contents are not `toBe` each other. Use `toEqual` for those.

Run the tests once, from the exercise folder:

```bash
cd exercises/ch11/e01-first-signal
```

```bash
npx vitest run
```

```text
 RUN  v5.1.2 /…/exercises/ch11/e01-first-signal

 Test Files  1 passed (1)
      Tests  1 passed | 4 todo (5)
```

Notice the imports. In Jest, `describe`, `test` and `expect` are globals. Vitest makes you import them, which means your editor and TypeScript know where they come from. (There is a `globals: true` setting, for moving a large Jest suite across. New tests should import.)

## A test has to be able to fail

The test above passes. That is half of what it is for. The other half is that it would **fail** if `singleFare` stopped charging £4.44 for that journey. A test is only as useful as the mistakes it would catch.

The rules for fares are in the comment above `singleFare`:

```ts
/**
 * The single fare between two stations, in pence.
 *
 * - 120p, plus 18p for every mile, or part of a mile, travelled.
 * - The same in either direction.
 * - Children pay half, rounded down to the nearest 10p.
 * - No fare is less than 150p, children's included.
 * - An unknown station code is a RangeError.
 */
```

For each rule, ask: if someone broke this rule, which test would fail? Then choose inputs where breaking it changes the answer. Finsbury Park to Alexandra Palace is 17.75 miles; part of a mile counts as a mile, so 18 miles, 444p. If `Math.ceil` became `Math.floor`, it would be 426p, and the test above fails. That rule is covered. If the child rule lost its rounding, nothing above would notice.

Errors need a matcher of their own. `toThrow` needs a **function** to call, so that it can catch what is thrown:

```ts
expect(() => singleFare('FPK', 'XYZ')).toThrow(RangeError)
```

Without the arrow, `singleFare` runs before `expect` is called, throws, and the test fails with the error instead of checking it.

<Quiz id="q-11-1">

PORTER writes tests for `singleFare` by calling it with twenty pairs of stations, and pasting each answer into the test as the expected value. All twenty pass. What do they prove?

- [ ] That `singleFare` follows the fare rules
  - They were never compared with the rules. If the code had a bug, the bug's answers were pasted in too.
- [x] That `singleFare` gives the same answers it gave when the tests were written
  - That has some value: it will catch accidental changes. But a bug that was there on the day is now written into the tests as the right answer. Work out the expected value from the rules, by hand, before you look at what the code says.
- [ ] Nothing: they will fail as soon as the code changes
  - Only if the change alters an answer. A refactoring that keeps every answer passes.

</Quiz>

## Exercise: First signal

```bash
npm run next
```

<Track ex="11.1" />

Turn the four `test.todo` lines into tests. The check runs your tests against `fares.ts`, where they must pass. Then it breaks `fares.ts` five times, one rule at a time, and runs them again: each time, at least one of your tests must fail. (This is called **mutation testing**. Tools such as Stryker do it automatically, to measure how much a test suite would really catch.)

## Running tests

`npx vitest run` runs every test once and exits. That is what CI should do, and it is what a check does.

While you work, start Vitest without `run`:

```bash
npx vitest
```

That is **watch mode**. Vitest runs the tests, then waits. When you save a file, it reruns the tests that depend on it, and no others. It knows which those are because it has Vite's module graph: the same graph the dev server uses to decide what to hot-update. Change `src/line/stations.ts`, and only the test files that import it, directly or through other modules, run again:

```text
 RERUN  src/line/stations.ts x1

 ❯ src/timetable.test.ts (2 tests | 1 failed) 7ms
   × station codes have names 4ms
```

Press `h` to see the keys: `a` reruns everything, `f` only the tests that failed, `p` filters by file name, `t` by test name, and `q` quits. `npx vitest` runs once instead of watching when it is not started from an interactive terminal, or when the `CI` environment variable is set, so the same script works in both places.

To run fewer tests:

| You want | Write |
|---|---|
| Files whose path contains `fares` | `npx vitest run fares` |
| Tests whose name contains `child` | `npx vitest run -t child` |
| One test, while you work on it | `test.only(…)` in the file |
| Not this test, for now | `test.skip(…)` |

`test.only` is easy to commit by accident, after which CI would run one test and report success. Vitest guards against that: when `CI` is set, a `.only` fails the run with `Unexpected .only modifier`.

## Reading a failure

This is part of a failure from the next exercise:

```text
 ❯ src/departures.test.ts (6 tests | 4 failed) 13ms
   ❯ nextDeparture (4)
     × finds the next train across ten o’clock 6ms
     × there is no train after the last one 1ms
   ❯ minutesToWait (2)
     × counts the minutes to the next train 2ms
     × counts across the hour 1ms

 FAIL  src/departures.test.ts > nextDeparture > finds the next train across ten o’clock
AssertionError: expected undefined to be '10:15' // Object.is equality

- Expected:
"10:15"

+ Received:
undefined

 ❯ src/departures.test.ts:16:55
     14|
     15|   test('finds the next train across ten o’clock', () => {
     16|     expect(nextDeparture(FROM_FINSBURY_PARK, '9:30')).toBe('10:15')
       |                                                       ^
     17|   })
```

Read it from the top:

1. **The summary.** Four of six tests failed. Two passed, which is information too: the code works for some inputs.
2. **The name**, with its `describe` groups: `nextDeparture > finds the next train across ten o’clock`. A good test name says what should happen, so a failing one says what does not.
3. **The assertion.** `expected undefined to be '10:15'`, with `- Expected` and `+ Received` below it. For objects, this is a line-by-line diff, with only the differing lines marked.
4. **The place.** The file, line and column, with the line of the test that failed.

Then look at the input on that line: `'9:30'`. The code found no train after half past nine, though there are six. Read the first failure carefully before you look at the others: several failures often have one cause, and the first one is usually the clearest.

## Exercise: Reading the signal

<Track ex="11.3" />

The tests in `departures.test.ts` are right. Find out from the failures what is wrong with `departures.ts`, and fix it. The check runs the test file as it was given to you, so the fix has to be in the code.

## One config for the app and its tests

Vitest reads `vite.config.ts`. Settings for the tests go in a `test` block in the same file:

```ts
/// <reference types="vitest/config" />
import { defineConfig } from 'vite'

export default defineConfig({
  resolve: {
    alias: { '@line': `${import.meta.dirname}/src/line` },
  },
  test: {
    include: ['src/**/*.test.ts'],
  },
})
```

The first line tells TypeScript about the `test` block. Without it, your editor underlines `test`, because Vite's own types do not have one.

Everything else in the file applies to the tests: the alias, `define`, plugins, and the `.env` files, read for a mode called `test` (so `import.meta.env.MODE` is `'test'`, and `.env.test` is read if it exists). The tests import modules exactly as the app does.

There is one way to lose all of that. If the project has a `vitest.config.ts`, **Vitest reads that file instead**, and `vite.config.ts` is not read at all. Projects often grow one when someone wants to keep test settings separate. If it does not bring the app's config with it, every alias in the app is unknown to the tests:

```text
Error: Cannot find package '@line/stations' imported from …/src/timetable.ts
```

Either put the `test` block in `vite.config.ts` and delete `vitest.config.ts`, or merge the two:

```ts
import { defineConfig, mergeConfig } from 'vitest/config'
import viteConfig from './vite.config.ts'

export default mergeConfig(viteConfig, defineConfig({
  test: { include: ['src/**/*.test.ts'] },
}))
```

Do not copy the alias into the second file. Two copies of a setting are correct until the day someone changes one of them.

<Quiz id="q-11-2">

The project's `.env` has `VITE_TICKETS_API_URL=https://tickets.northern-heights.example/api`. A test prints `import.meta.env.VITE_TICKETS_API_URL`. What does it print?

- [x] `https://tickets.northern-heights.example/api`
  - Vitest loads `.env` files the way the dev server does, for the mode `test`. A `.env.test` file, if there were one, would override it, which is a good place for a test address.
- [ ] `undefined`, because `.env` is only read by the dev server and the build
  - Tests go through the same pipeline, `.env` included.
- [ ] An error: `import.meta.env` does not exist in Node
  - It does not exist in plain Node. The tests are not run as plain Node: Vite transforms them first.

</Quiz>

## Exercise: One config

<Track ex="11.2" />

The timetable tests cannot find the app's alias or its edition. Make Vitest use the app's config, without a second copy of it.

::: details Reference solutions (try first)
<<< @/../solutions/ch11/e01-first-signal/src/fares.test.ts

<<< @/../solutions/ch11/e03-reading-the-signal/src/departures.ts

<<< @/../solutions/ch11/e02-one-config/vitest.config.ts
:::

## Patch review: the Jest tests

::: porter
I have migrated the ticket office's tests from Jest to Vitest. I replaced the imports from `@jest/globals` with imports from `vitest`, moved the settings from `jest.config.js` into `vite.config.ts`, and removed Jest and `ts-jest` from the project. The tests run in a fraction of the time, and all of them pass:

```text
 Test Files  1 passed (1)
      Tests  5 passed (5)
```
:::

A month later, Tomasz rang from the ticketing company. Every refund the ticket office had issued since the migration was 99p too generous.

Here are the ticket office's files after PORTER's migration. One line is wrong.

<Review id="r-11" flaw="9" nudge="Jest's last run reported 9 tests. Which files did Vitest run?">

```text:line-numbers
northern-heights-tickets/
├── package.json
├── vite.config.ts
└── src/
    ├── fares.ts
    ├── fares.test.ts
    ├── refunds.ts
    └── __tests__/
        └── refunds.ts
```

<div class="verdict">

**Line 9 is a test file that Vitest does not know is a test file.**

Jest's default finds tests two ways: files named `*.test.*` or `*.spec.*`, and **any** file in a folder called `__tests__`. Vitest's default is only the first:

```text
include: **/*.{test,spec}.?(c|m)[jt]s?(x)
```

So `src/__tests__/refunds.ts` was never run. Not skipped, not failed: Vitest does not know it is there. PORTER's own report shows it. Jest ran nine tests in two files; Vitest ran five tests in one. Even naming the file does not help: `npx vitest run src/__tests__/refunds.ts` answers `No test files found`.

Rename it `refunds.test.ts` (or add the pattern to `test.include`), and the four refund tests run. Three of them fail:

```text
AssertionError: expected 443 to be 344 // Object.is equality
```

`refunds.ts` says `ADMIN_FEE = 1`, and every amount in it is in pence. The fee was meant to be 100. The tests knew. They were the only part of the project that did, and the migration had quietly stopped running them.

The suite passed for the wrong reason: not because the code was right, but because the test that would have said otherwise was not there.

</div>
</Review>

```bash
npm run check 11.4
```

<Track ex="11.4" />

<Quiz id="q-11-3">

What is the quickest way to catch this kind of mistake in a migration?

- [ ] Read every test file after the migration
  - That would find PORTER's conversions, which were correct. The problem was a file that is not a test file to Vitest, however good its contents.
- [x] Compare the number of tests before and after
  - Jest reported nine; Vitest reported five. A migration should not change what is tested, so the count should not change either. When it does, find out why before you remove the old runner.
- [ ] Run Vitest with `--allowOnly`
  - That allows `.only`. It has nothing to do with which files are found.

</Quiz>

## Logbook

::: logbook
<!-- #region logbook -->
- **A test has to be able to fail.** For each test, ask what change to the code would make it fail. If you cannot think of one, it is not checking anything.
- **Expected values come from the rules, not from the code's current output.** Pasted answers make today's bugs permanent.
- **Compare test counts before and after a migration or config change.** A file that stops running does not fail.
- **Vitest runs only `*.test.*` and `*.spec.*` files by default.** Jest also ran everything in `__tests__/`.
- **A `vitest.config.ts` replaces `vite.config.ts` for the tests.** Merge it with the app's config; do not copy settings into it.
- **When a correct test fails, fix the code.** Changing the expected value to match is the one fix a review should never accept.
<!-- #endregion logbook -->
:::

Next: [Waiting for trains](/part3/ch12-waiting-for-trains), where tests have to wait for things that happen later, and PORTER writes an assertion that is never checked.
