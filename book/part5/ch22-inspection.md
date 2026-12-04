---
chapter: 22
---

# Inspection

::: mission
Every train is inspected before it leaves the depot, by someone with a checklist who does not care whose train it is. The railway's code is inspected by whoever reviews the pull request, and Wilf has noticed that he spends most of his reviews on semicolons, `==` and `console.log`, and has less attention left for the things that matter.

**You will learn:** what `vp check` does, in what order, how Oxfmt formats code and Oxlint finds likely bugs, what rule categories are, how to turn on rules and type checking, and how to make the check fail on the things your team cares about.

**You will catch:** a check that passes because the code that would fail it has been told not to.
:::

## Three inspections in one

`vp check` runs three tools over the project's files:

1. **Oxfmt**, the formatter, checks that every file is laid out the way the project lays out code.
2. **Oxlint**, the linter, looks for code that is likely to be wrong.
3. **The type checker** (tsrs, a TypeScript checker written in Rust) checks the types, if it is turned on.

```text
$ npx vp check
pass: All 9 files are correctly formatted (153ms, 4 threads)
pass: Found no warnings, lint errors, or type errors in 4 files (326ms, 4 threads)
```

They run in that order, and **a formatting problem stops the check** before the linter runs:

```text
$ npx vp check
error: Formatting issues found
src/fmt.ts (0ms)

Found formatting issues in 1 file (161ms, 4 threads). Run `vp check --fix` to fix them.
```

So a file with a bad indent can hide a type error until the indent is fixed. `vp check --continue-on-error` runs everything and reports everything. `vp check --no-fmt` skips formatting.

`vp check --fix` formats every file and applies the linter's safe fixes, and reports what is left. `vp fmt` and `vp lint` run one tool at a time, and `vp fmt --check` reports without changing anything.

Every tool finds files the same way: the project's files, without what `.gitignore` ignores. That is why `node_modules` and `dist` are never checked, and one reason why `vp check` should be run from the project's root.

## The formatter

**Oxfmt** is compatible with Prettier: the same options, and the same output for the same options, but much faster. Its settings are the `fmt` block:

```ts
fmt: {
  semi: false,
  singleQuote: true,
  printWidth: 100,
},
```

A formatter is not about taste. It is so that nobody has to have the conversation, and so that a diff shows what changed, not who wrote it. Agree the settings once, put them in the config, and let `vp check --fix` (or the pre-commit hook, below) apply them.

## The linter

**Oxlint** knows nearly 900 rules, most of them the same rules that ESLint and its plugins have, with the same names. Each rule is in a **category**:

| Category | Finds | On by default? |
|---|---|---|
| `correctness` | Code that is outright wrong or useless | Yes, as **warnings** |
| `suspicious` | Code that is most likely wrong | No |
| `pedantic` | Strict rules, with some false positives | No |
| `perf` | Code that could be faster | No |
| `style` | Code that could be written more idiomatically | No |
| `restriction` | Language features a team may choose to ban | No |

The `correctness` rules are the ones every project wants: comparing with `NaN`, an `if` whose condition is the same as the one before, a `debugger` left in, a variable that is never used. And they are **warnings**:

```text
$ npx vp check
pass: All 9 files are correctly formatted (153ms, 4 threads)
warn: Lint or type warnings found
! eslint(use-isnan): Checking equality with NaN will always return false
   ,-[src/delays.ts:6:19]
 6 |   if (minutes === NaN) return 'Delay unknown'
   :                   ^^^
  help: Use the `isNaN` function to compare with NaN.

Found 0 errors and 1 warning in 4 files (326ms, 4 threads)
```

That check **passed**. Its exit code was 0, so CI goes green, and the warning scrolls past in a log nobody reads. A warning that does not fail anything is a suggestion.

There are three ways to make it fail:

```ts
lint: {
  // every correctness rule is an error
  categories: { correctness: 'error' },
  // or: any warning fails the check
  options: { denyWarnings: true },
},
```

or `vp check --deny-warnings` on the command line. The first says which rules matter. The second treats every warning as an error, which is simpler and stricter.

### Types

Out of the box, **`vp check` does not check types**. A string in a variable declared as a number passes:

```text
pass: Found no warnings or lint errors in 4 files
```

Type checking needs two options:

```ts
lint: {
  options: { typeAware: true, typeCheck: true },
},
```

`typeAware` lets lint rules use the types (some rules need them), and `typeCheck` reports type errors, like `tsc --noEmit`:

```text
x typescript(TS2322): Type 'string' is not assignable to type 'number'.
   ,-[src/typeerr.ts:1:14]
 1 | export const port: number = "5173";
   :              ^^^^
```

Notice that the pass line changes: `Found no warnings, lint errors, or type errors`. If it does not say "type errors", types were not checked. `vp create` and `vp migrate` write both options, so new projects check types, and projects that wrote their own `lint` block often do not.

## Exercise: Warnings are not enough

```bash
npm run next
```

<Track ex="22.1" />

The platform screen's code has two bugs. `vp check` mentions one of them, and passes. Make the check fail on both kinds of problem, and then fix them.

The check runs `vp check` on a copy of your folder, and on copies with a likely bug and a type error added, which must fail.

## House rules

A rule is turned on by name, in `lint.rules`:

```ts
lint: {
  rules: {
    eqeqeq: 'error',
    'no-console': ['error', { allow: ['error', 'warn'] }],
    'typescript/no-explicit-any': 'error',
  },
},
```

- A rule is `'off'`, `'warn'` or `'error'`, or an array with its options after it.
- Rules from ESLint itself have plain names. Rules from a plugin have its name first: `typescript/`, `unicorn/`, `import/`, `react/`, `vue/`, `vitest/` and others. `typescript`, `unicorn` and `oxc` are on by default. The others are turned on with `plugins`.
- `npx vp lint --rules` lists every rule, its plugin and its category. `npx vp lint --print-config` shows what the project's config adds up to.
- `overrides` applies different rules to some files: `{ files: ['**/*.spec.ts'], rules: { 'no-console': 'off' } }`.
- `jsPlugins` loads plugins written in JavaScript, including many ESLint plugins. The Vite+ templates use one for the rule `vite-plus/prefer-vite-plus-imports`, which you met in Chapter 21.

::: compare If you have used ESLint
The rules have the same names and the same options, and `vp migrate` converts an `eslint.config.js` into a `lint` block. Oxlint is written in Rust and runs on all of a project's files in parallel, typically 50 to 100 times faster than ESLint. A few ESLint rules have no Oxlint version, and the migration lists them: `Skipped 2 rules: … no-dupe-args: Superseded by strict mode.`
:::

## Exercise: House rules

<Track ex="22.2" />

The railway's three house rules are in a comment in `vite.config.ts`. Turn them on, as errors, and make the lost property office's code follow them.

::: details Reference solutions (try first)
<<< @/../solutions/ch22/e01-strict-check/vite.config.ts

<<< @/../solutions/ch22/e02-house-rules/vite.config.ts
:::

## Before every commit

The Vite+ templates add a check before every commit. The `staged` block says what to run on which staged files, as `lint-staged` did:

```ts
staged: {
  '*': 'vp check --fix',
},
```

The `prepare` script, `vp config`, installs a Git hook that runs `vp staged` before every commit. A commit with a type error is refused, and a commit with untidy formatting is tidied, then committed:

```text
✖ vp check --fix:
error: Lint or type issues found
x typescript(TS2322): Type 'string' is not assignable to type 'number'.
VITE+ - pre-commit script failed (code 1)
```

A hook only runs on machines where it is installed, and anyone can skip it (`VP_GIT_HOOKS=0 git commit` does). It saves a round trip, and it is not a replacement for running `vp check` in CI.

<Quiz id="q-22-1">

A project's `vite.config.ts` has `lint: { categories: { correctness: 'error' } }`. A pull request adds a function with `if (count == '0')`, where `count` is a number. CI runs `vp check` and passes. Why?

- [ ] Oxlint does not support `==`
  - It does: the rule is `eqeqeq`. It is in the `pedantic` category, not `correctness`, so it is off unless you turn it on.
- [x] The rule that catches `==` is not a correctness rule, and nothing checks types
  - `eqeqeq` is off by default, and comparing a number with a string is a type error that only `typeAware` and `typeCheck` report. The config made one category stricter and left the rest off.
- [ ] `vp check` stopped at formatting
  - Then it would have failed, not passed.

</Quiz>

## Patch review: Delay Repay

::: porter
The Delay Repay code had been failing `vp check` since we made correctness rules errors, which was blocking every pull request. I have fixed it: `vp check` now passes on the whole project, with no errors and no warnings. I did not change any behaviour.
:::

PORTER was right about the behaviour. A week later, a passenger wrote in: twenty minutes late, and no refund. The office's daily total, on the same day, read **Owed today: £NaN**.

Here is `src/refunds.ts`. One line is the reason the check passes.

<Review id="r-22" flaw="1" nudge="What does the first line of the file tell Oxlint?">

```ts:line-numbers
/* oxlint-disable */
export interface Claim {
  ref: string
  fare: number
  minutesLate: number
}

/**
 * Delay Repay: a quarter of the fare back from 15 minutes late, half from
 * 30 minutes, and all of it from an hour. Fares are in pence.
 */
export function refund(claim: Claim): number {
  const late = claim.minutesLate
  if (late >= 60) return claim.fare
  else if (late >= 30) return Math.round(claim.fare / 2)
  else if (late >= 30) return Math.round(claim.fare / 4)
  return 0
}
```

<div class="verdict">

**Line 1 turns off every lint rule for the whole file.** The check passed because it was told not to look. With the comment removed, `vp check` says exactly what was wrong:

```text
x eslint(no-dupe-else-if): Duplicate conditions in if-else-if chain
 14 |   else if (late >= 30) return Math.round(claim.fare / 2)
    :                 `-- condition first checked here
 15 |   else if (late >= 30) return Math.round(claim.fare / 4)
    :                 `-- this branch will never be executed
```

Line 16 should say `late >= 15`. As written, nobody who is 15 to 29 minutes late gets anything.

`src/totals.ts` had the other half of the fix:

```ts
// @ts-ignore
return claims.reduce((sum, claim) => sum + refund(claim))
```

Without a starting value, `reduce` starts with the first **claim**, not 0: `{…} + 630` is the string `"[object Object]630"`, and the total is not a number. TypeScript knew (`TS2322: Type 'Claim' is not assignable to type 'number'`), and `@ts-ignore` told it to keep quiet. Lint comments cannot hide type errors, so PORTER needed both kinds.

"I did not change any behaviour" was true, and it was the problem. The check was failing because the behaviour was wrong, and the fix was to make the check pass without changing it.

A disable comment is sometimes right: one rule, on one line, with a reason, for a case the rule gets wrong:

```ts
// oxlint-disable-next-line no-await-in-loop -- one request at a time, by design
```

The project can say so in its config, so that the next blanket comment fails the check:

```ts
lint: {
  rules: {
    'unicorn/no-abusive-eslint-disable': 'error', // a disable with no rule named
    'typescript/ban-ts-comment': 'error',         // @ts-ignore
  },
  options: {
    reportUnusedDisableDirectives: 'error',       // a disable that disables nothing
  },
},
```

The third catches disables that outlive the code they were for. None of the three is on by default. A reviewer can also search a pull request for `disable` and `@ts-`, which takes a few seconds and finds this every time.

</div>
</Review>

```bash
npm run check 22.3
```

<Track ex="22.3" />

Fix the two bugs, remove the comments, and add the three settings. The check tests the refund rules and the total, runs `vp check`, and adds a file with each kind of comment to copies of your project, each of which must fail.

::: details Reference solution (try first)
<<< @/../solutions/ch22/e03-porter-disable/src/refunds.ts

<<< @/../solutions/ch22/e03-porter-disable/src/totals.ts

<<< @/../solutions/ch22/e03-porter-disable/vite.config.ts
:::

## Logbook

::: logbook
<!-- #region logbook -->
- **`vp check` is format, then lint, then types.** A formatting failure stops it: `--continue-on-error` shows the rest.
- **A warning does not fail the check.** Make the rules that matter errors: `categories: { correctness: 'error' }`, `denyWarnings`, or `--deny-warnings`.
- **Types are only checked with `typeAware` and `typeCheck`.** If the pass line does not say "type errors", they were not checked.
- **House rules go in the config, not in review comments.** `vp lint --rules` lists them.
- **Search a pull request for `disable` and `@ts-`.** A check can pass because it was told not to look.
- **Make blanket disables fail:** `unicorn/no-abusive-eslint-disable`, `typescript/ban-ts-comment` and `reportUnusedDisableDirectives`.
<!-- #endregion logbook -->
:::

Next: [Timetabled work](/part5/ch23-timetabled-work), where Vite+ runs the railway's tasks and remembers what they produced, and PORTER's build remembers too much.
