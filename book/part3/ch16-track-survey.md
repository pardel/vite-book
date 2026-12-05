---
chapter: 16
---

# Track survey

::: mission
Every few years the line is surveyed: someone walks every mile and notes which parts have been inspected and which have not. A test suite can be surveyed the same way. Vitest can record which lines of your code ran while the tests ran, and fail the build if too little did. This chapter covers that survey, what it can and cannot tell you, and how one config runs Node tests and browser tests side by side on the build server.

**You will learn:** how to measure coverage with V8, what statements, branches, functions and lines mean, how to set thresholds, how to split tests into projects with their own setup files, and the reporters and sharding a build server needs.

**You will catch:** a 100% survey that achieved its number by leaving out the one file that mattered.
:::

## The survey

```bash
npx vitest run --coverage
```

With `--coverage`, Vitest asks **V8**, the JavaScript engine inside Node and Chromium, to count which parts of each file ran during the tests. (It needs the `@vitest/coverage-v8` package, which this course has. Vitest offers to install it the first time if it is missing.) After the tests, it prints a table:

```text
 % Coverage report from v8
----------|---------|----------|---------|---------|-------------------
File      | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
----------|---------|----------|---------|---------|-------------------
All files |   58.33 |       50 |     100 |   58.33 |
 quote.ts |   58.33 |       50 |     100 |   58.33 | 24,28,31,34,37
----------|---------|----------|---------|---------|-------------------
```

That is the fares office's `quote.ts` with its one starter test, an adult single in the peak. Lines 24 to 37 are the error for a bad distance and the rules for off-peak, children, railcards and returns, and none of them has run.

- **Statements**: how many of the statements ran.
- **Branches**: each `if`, `else`, `? :`, `&&`, `||` and `??` has two or more ways through. How many of those ways did some test take?
- **Functions**: how many functions were called at least once.
- **Lines**: how many lines with code on them ran.
- **Uncovered Line #s**: the lines no test reached. This is the useful column.

It also writes a full report to `coverage/`. Open `coverage/index.html` in a browser to see each file with the lines that never ran marked in red, and the branches never taken marked in yellow. Add `coverage/` to `.gitignore`: it is rebuilt each run.

### Which files are surveyed

By default, Vitest surveys only the files the tests **imported**. A file that no test touches does not appear in the table at all, so it cannot drag the numbers down, and nobody notices it is missing. Say which files should be surveyed with `include`:

```ts
export default defineConfig({
  test: {
    coverage: {
      include: ['src/**/*.ts'],
      exclude: ['src/**/*.test.ts'],
    },
  },
})
```

Now a file with no tests appears with 0%, which is the truth.

### What the survey does not tell you

Coverage records that a line **ran**. It does not record whether anything checked what it did. This test covers every line of `quote` that its journey passes through, and checks nothing:

```ts
test('quotes a fare', () => {
  quote({ miles: 3.5, peak: false })
})
```

Coverage finds the code no test reaches. That is useful: untested code is code you know nothing about. But 100% does not mean the code is right, or even that it is tested. The checks in this course have been doing something stronger all along: they change your code, and see whether a test fails. That is called **mutation testing**, and it is a better measure of a suite than coverage, and much slower.

## Thresholds

A number nobody looks at drifts. **Thresholds** make the build fail when coverage falls below a level:

```ts
coverage: {
  include: ['src/**/*.ts'],
  exclude: ['src/**/*.test.ts'],
  thresholds: {
    lines: 90,
    branches: 85,
  },
},
```

```text
ERROR: Coverage for lines (58.33%) does not meet global threshold (90%)
ERROR: Coverage for branches (50%) does not meet global threshold (85%)
```

The run exits with code 1, as it would if a test had failed. Thresholds are checked only when coverage is measured, so the build server should run `vitest run --coverage`.

Choose thresholds from where the project is, and raise them as it improves. A threshold of 100% on a small, important module is reasonable. On a whole application it mostly produces tests written to touch lines rather than to check behaviour.

<Quiz id="q-16-1">

`quote.ts` has 100% line and branch coverage. Someone changes `Math.round` to `Math.floor` in the off-peak rule. Which is true?

- [ ] A test must fail: every line is covered
  - The line runs, but a test fails only if some assertion depends on the exact rounding. A covered line can still be unchecked.
- [x] A test fails only if one checks an off-peak fare where rounding up and rounding down differ
  - 192 × 0.8 is 153.6: `round` gives 154, `floor` gives 153. A test of that journey catches the change. A test of a journey where the result is a whole number does not.
- [ ] Coverage drops, so the threshold fails the build
  - The same lines run as before. Coverage has no idea the answer changed.

</Quiz>

## Exercise: Surveying the fares office

```bash
npm run next
```

<Track ex="16.1" />

Set up the survey and thresholds in `vite.config.ts`, then write tests until every line and branch of `quote.ts` is covered. The check runs your tests with coverage, then removes all but one of them to make sure the thresholds fail the run, then changes `quote.ts` five ways to make sure your tests check what they cover.

::: details Reference solution (try first)
<<< @/../solutions/ch16/e01-fares-survey/vite.config.ts

<<< @/../solutions/ch16/e01-fares-survey/src/quote.test.ts
:::

## Projects

Chapter 15 ended with a question: most tests should run in Node, a few need a browser. **Projects** let one config describe several groups of tests, each with its own settings:

```ts
export default defineConfig({
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          include: ['src/**/*.test.ts'],
          exclude: ['src/**/*.browser.test.ts'],
          setupFiles: ['./src/test/no-network.ts'],
        },
      },
      {
        extends: true,
        test: {
          name: 'browser',
          include: ['src/**/*.browser.test.ts'],
          browser: {
            enabled: true,
            provider: playwright(),
            headless: true,
            instances: [{ browser: 'chromium' }],
          },
        },
      },
    ],
  },
})
```

- **`name`** labels each test in the output, and lets you run one project on its own: `npx vitest run --project unit`.
- **`extends: true`** gives the project everything else in this config: the `resolve.alias`, the `define`s, the plugins, and the rest of `test`.
- **`include`** and **`exclude`** decide which files belong to which project. A naming convention such as `.browser.test.ts` makes that easy to read.

A run labels each test with its project:

```text
 ✓ |unit| src/fares.test.ts > a child pays half, rounded down to 10p
 ✓ |unit| src/live.test.ts > reads the delay from the feed
 ✓ |browser (chromium)| src/board-view.browser.test.ts > hides the platform on a phone
```

Coverage covers all projects together. V8 counts in Node and in Chromium alike, and Vitest merges the counts into one report.

## Setup files

Chapter 13 promised a place for a stand-in that every test file needs. **`setupFiles`** lists files that Vitest runs before **each** test file in the project, in the same module world as the tests:

```ts
// src/test/no-network.ts
globalThis.fetch = async (input) => {
  throw new Error(`a unit test tried to use the real network: ${String(input)}`)
}
```

Every unit test file now starts with a `fetch` that refuses to go anywhere. A test that needs the feed replaces it with a stand-in, as in Chapter 13. A test that forgets fails at once with a clear message, instead of quietly reaching the real feed, or hanging until it times out.

Setup files are also the place for anything every file needs: extra matchers, a fixed time zone, cleaning up the DOM after each test. Keep them short. Every test file pays for them, and a reader of a test cannot see them.

<Quiz id="q-16-2">

A setup file replaces `fetch`. One test file uses `vi.spyOn(globalThis, 'fetch')` and the config has `restoreMocks: true`. After that file's first test, what is `fetch`?

- [ ] The real `fetch`
  - Restoring a spy puts back what was there when the spy was made. When the test made it, the setup file had already replaced `fetch`.
- [x] The setup file's `fetch`, which throws
  - The setup file runs first, then the test spies on what it finds, and the restore puts that back. Each test file gets a fresh run of the setup file too.
- [ ] Still the spy, until the end of the file
  - `restoreMocks` restores after each test, not each file.

</Quiz>

## Exercise: Two kinds of track

<Track ex="16.2" />

The exercise has Node tests and a browser test, and a config that runs them all in Node. Split them into a `unit` project and a `browser` project, and write the setup file. The check runs each project on its own, and adds a new unit test file of its own to make sure the setup file reaches every file.

::: details Reference solution (try first)
<<< @/../solutions/ch16/e02-two-kinds-of-track/vite.config.ts

<<< @/../solutions/ch16/e02-two-kinds-of-track/src/test/no-network.ts
:::

## On the build server

The default reporter is written for a person at a terminal. A build server wants other formats, and Vitest can write several at once:

```bash
npx vitest run --reporter=default --reporter=junit --outputFile.junit=reports/junit.xml
```

- **`junit`** writes the XML that most CI systems read to show test results in their own pages.
- **`json`** writes everything as JSON, for your own scripts. (The checks in this course read it.)
- **`github-actions`** turns each failure into an annotation on the line of the pull request where it happened. Vitest adds it by itself when it runs on GitHub Actions.

### Sharding

When the suite gets slow, split it across machines. `--shard=1/3` runs the first third of the test files, `--shard=2/3` the second, and so on. Each machine writes its results as a **blob**, and a last step merges them into one report:

```yaml
jobs:
  test:
    strategy:
      matrix:
        shard: [1, 2, 3]
    steps:
      # … checkout, setup-node, npm ci …
      - run: npx vitest run --shard=${{ matrix.shard }}/3 --reporter=blob
      - uses: actions/upload-artifact@v4
        with:
          name: blob-${{ matrix.shard }}
          path: .vitest/blob/
  report:
    needs: test
    steps:
      # … download the three artifacts into .vitest/blob/ …
      - run: npx vitest run --merge-reports
```

`--merge-reports` reads every blob in `.vitest/blob/` and reports as if one machine had run the whole suite. To merge coverage as well, add `--coverage` to each shard and to the merge.

## Patch review: the survey that left out Delay Repay

::: porter
The coverage job has been failing at 61% against a 95% threshold since we added Delay Repay. `delay-repay.ts` is legacy code, carried over from the old booking system, and hard to test, so I have excluded it from the coverage survey. Coverage is now 100% and the build is green.
:::

In March, the Northern Heights Line received a letter from the rail regulator. Over the winter, 214 passengers whose trains were exactly an hour late had claimed Delay Repay, and every one had been paid half their fare instead of all of it.

Here is the config PORTER changed. One line is wrong.

<Review id="r-16" flaw="11" nudge="The report says 100%. 100% of what? Count the files it lists.">

```ts:line-numbers
/// <reference types="vitest/config" />
import { defineConfig } from 'vite'

export default defineConfig({
  test: {
    coverage: {
      include: ['src/**/*.ts'],
      exclude: [
        'src/**/*.test.ts',
        // Legacy, hard to test, and dragging the numbers down.
        'src/delay-repay.ts',
      ],
      thresholds: {
        lines: 95,
        branches: 90,
      },
    },
  },
})
```

<div class="verdict">

**Line 11 removes the one file with no tests from the survey of files with no tests.** After it, the report is honest about what it measures, and what it measures is no longer the codebase:

```text
 % Coverage report from v8
No files with missing coverage.
1 file fully covered.
```

One file: `fares.ts`. `delay-repay.ts` decides how much money passengers are owed, it was not tested at all, and now the survey says nothing about it. The threshold was doing its job, which was to say "this code has no tests", and the patch made it stop saying so.

Writing the tests takes less time than writing the excuse. The rules are in the comment at the top of the file, four bands of delay, and a good test checks each band at **both ends**, because that is where mistakes in `<` and `<=` live: 14 and 15 minutes, 29 and 30, 59 and 60. The test for 60 fails:

```ts
if (minutes > 60) {     // should be >= 60
  return fare
}
```

An hour late is "60 minutes late or more". The code paid exactly-an-hour as half. Fix it to `>=`, take `delay-repay.ts` out of `exclude`, and the survey passes with the file in it.

`exclude` has honest uses: generated code, type declarations, test helpers, a file that only re-exports others. "Hard to test" is not one of them. Hard-to-test code is usually the code with the most rules in it, and that is where the tests are needed most. When a file truly cannot be tested yet, leave it in the survey and lower the threshold, with a comment saying why. Then the number stays honest.

</div>
</Review>

```bash
npm run check 16.3
```

<Track ex="16.3" />

::: details Reference solution (try first)
<<< @/../solutions/ch16/e03-porter-survey/src/delay-repay.test.ts
:::

## Logbook

::: logbook
<!-- #region logbook -->
- **Coverage shows what never ran. It cannot show what was checked.** A covered line can be wrong.
- **Set `coverage.include`**, or files no test imports are left out of the survey entirely.
- **Read the Uncovered Line #s column**, and open `coverage/index.html` for the branches.
- **Thresholds stop the number drifting.** Set them from where the project is, and raise them.
- **`coverage.exclude` is for code that is not yours to test**, such as generated files, not for code that is hard to test.
- **Test each band of a rule at both ends.** Off-by-one mistakes live at the boundaries.
- **Projects run Node tests and browser tests from one config.** `--project name` runs one of them.
- **Setup files run before each test file in their project.** Use them for what every file needs, and keep them short.
- **On CI: `junit` for the CI's own pages, `github-actions` annotations, and `--shard` with `--reporter=blob` and `--merge-reports` when the suite is slow.**
<!-- #endregion logbook -->
:::

That is the end of Part 3. The railway's code now has signals: tests in Node and in a real browser, stand-ins for the feed, photographs of the posters, and a survey that says which parts nobody has inspected. Part 4, **The engine shed**, opens up the machinery that every one of those tools runs on: Vite's plugins. It starts with [Inside the engine](/part4/ch17-inside-the-engine).
