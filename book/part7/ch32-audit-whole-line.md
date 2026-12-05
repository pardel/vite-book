---
chapter: 32
---

# Audit 3: the whole line

::: mission
No new material today. Opening day is in two weeks, and everything the public will see is in one repository: the opening-day site, and the fares library that the site, the ticket machines and two neighbouring railways use. PORTER has finished the site, and says the whole line is ready. Edie wants a last inspection before the doors open, and this time she wants it done with every tool the railway has.

**You will do:** a full review of a monorepo, tools first: install, check, build, test and run it, then read what the tools could not.

**You will find:** six flaws, from the first five parts of the course. Every tool passes on five of them.
:::

::: porter
The line is ready for opening day. `vp run ready` passes from a fresh clone: the fares library builds, then the site, then `vp check` finds no formatting, lint or type errors, and every fares test passes. The journey planner is loaded only when a visitor asks for it, the countdown's date is set in one place, and the preview banner is only for us.
:::

## How to audit

The passes are the ones from Audits 1 and 2, with one more at the start. A project with a toolchain should be asked what its tools say before anyone reads a line, because the tools are faster than you, and never tired. Then everything you read is something they could not check.

**Pass 0. Run the tools.** In the exercise folder:

```bash
cd exercises/ch32/northern-heights
```

```bash
npx vp install
```

```bash
npx vp run ready
```

Read all of it, not only the last line. Then start the site, open it, and press every button:

```bash
npx vp run @northern-heights/site#dev
```

**Pass 1. What is it for?** Read the comments, and PORTER's note, and collect the promises: "only in the dev server", "loaded when it is asked for", "children under 16".

**Pass 2. What does the passenger get?** Build the site, then look in `apps/site/dist/` at what the public will download: the HTML, the scripts, the files. Serve it with `npx vp preview` in `apps/site`, and compare it with what the dev server showed you.

**Pass 3. Search.**

```bash
grep -rnE "@ts-|define: |import\(|'/src/|apply: |transformIndexHtml|<= |workspace:" . --exclude-dir=node_modules --exclude-dir=dist
```

The search matches seven lines. Two are correct.

**Pass 4. Code against promises,** with the list from pass 1. Include the tests: their expected values are promises too, and should come from the rules, not from the code.

## The line

Do your review before running any checks. For each finding, write down the file and line, who would notice, and the chapter it comes from.

::: code-group

<<< @/../exercises/ch32/northern-heights/package.json{json:line-numbers} [package.json]

<<< @/../exercises/ch32/northern-heights/vite.config.ts{ts:line-numbers} [vite.config.ts]

<<< @/../exercises/ch32/northern-heights/apps/site/vite.config.ts{ts:line-numbers} [site/vite.config.ts]

<<< @/../exercises/ch32/northern-heights/apps/site/plugins/preview-banner.ts{ts:line-numbers} [site/plugins/preview-banner.ts]

<<< @/../exercises/ch32/northern-heights/apps/site/src/main.ts{ts:line-numbers} [site/src/main.ts]

<<< @/../exercises/ch32/northern-heights/apps/site/src/header.ts{ts:line-numbers} [site/src/header.ts]

<<< @/../exercises/ch32/northern-heights/apps/site/src/planner.ts{ts:line-numbers} [site/src/planner.ts]

<<< @/../exercises/ch32/northern-heights/apps/site/src/countdown.ts{ts:line-numbers} [site/src/countdown.ts]

<<< @/../exercises/ch32/northern-heights/apps/site/src/poster.ts{ts:line-numbers} [site/src/poster.ts]

<<< @/../exercises/ch32/northern-heights/apps/site/src/fare-panel.ts{ts:line-numbers} [site/src/fare-panel.ts]

<<< @/../exercises/ch32/northern-heights/packages/fares/package.json{json:line-numbers} [fares/package.json]

<<< @/../exercises/ch32/northern-heights/packages/fares/src/price.ts{ts:line-numbers} [fares/src/price.ts]

<<< @/../exercises/ch32/northern-heights/packages/fares/src/price.test.ts{ts:line-numbers} [fares/src/price.test.ts]

:::

The site's `src/opening-week.json` is every train in the opening week, about 28 kB. `src/assets/opening-day.svg` is the poster. The fares library's `zones.ts` puts Finsbury Park in zone 1 and Crouch End in zone 3.

## The findings

Open these once you have your own list. They are in the order of the parts of the course they come from.

::: details Finding 1
**`apps/site/src/poster.ts`, line 3: the poster's address is a string.** `/src/assets/opening-day.svg` works in the dev server, which serves the project's files as they are, `src/` included. The build has no `src/`. Vite never saw the file, because a path in a string is not an import: nothing copied it into `dist/`, and nothing changed the address. On the public site, the poster is a broken image.

Pass 0 could not see it: the dev server shows the poster, and the build has nothing to warn about. Pass 2 sees it, in `vp preview`, and the search finds it.

```ts
import posterUrl from './assets/opening-day.svg'

img.src = posterUrl
```

This is Chapter 3's lesson. The poster is small, so the build now puts it in the script as a `data:` URL. A larger image would be copied into `dist/assets/` with a hash in its name.
:::

::: details Finding 2
**`apps/site/vite.config.ts`, line 8: the opening day is defined as code, not as a string.** `define` pastes its value into the code exactly as written, so `new Date(__OPENING_DAY__)` becomes `new Date(2027-03-14)`, which is `new Date(2010)`: two seconds after midnight on 1 January 1970. The build says so, in the script:

```js
new Date(2010)
```

So `daysToGo` is about minus 20,800, and the countdown on the home page says "The line is open!", two weeks before it is.

TypeScript cannot see it: `globals.d.ts` says `__OPENING_DAY__` is a string, and TypeScript believes it. The tests cannot see it: there is no test of the countdown. It is in PORTER's note ("the countdown's date is set in one place") and that is true. It is set wrongly in one place.

```ts
__OPENING_DAY__: JSON.stringify('2027-03-14'),
```

This is Chapter 5's lesson: `define` values are code.
:::

::: details Finding 3
**`apps/site/src/header.ts`, line 1: the header imports the planner, so the planner is in every visitor's download.** The comment in `main.ts` promises that the planner is loaded when asked for, and line 14 has the dynamic import to do it. But `header.ts` needs the button's label, which lives in `planner.ts`, and imports it. Importing one constant imports the module, and the module imports `opening-week.json`. So the planner, with the whole timetable, is in the entry chunk, and the dynamic import moves nothing.

This one the tools did report. In pass 0, between the file sizes and `✓ built`:

```text
[INEFFECTIVE_DYNAMIC_IMPORT] src/planner.ts is dynamically imported by src/main.ts but also statically imported by src/header.ts, dynamic import will not move module into another chunk.
```

`vp run ready` still passed, because a warning does not fail a build. Move the label into a module of its own, and have the header import it from there:

```ts
// src/labels.ts
export const PLANNER_LABEL = 'Plan a journey'
```

The entry script goes from 20.3 kB to 4.8 kB, and the planner gets a chunk of its own, of 16.4 kB, which most visitors never download.

This is Chapter 7's patch, almost exactly. It was a list of tips there, and a button's label here.
:::

::: details Finding 4
**`packages/fares/src/price.ts`, line 24: 16-year-olds pay the child fare, and `price.test.ts` line 14 says they should.** The comment on line 19 says children under 16 pay half. Line 24 says 16 or under. One of them is wrong, and the railway's fares policy says under 16, so it is the code.

The test on lines 13 to 15 should have caught it, and confirms it instead. Its name says what it tests ("a 16-year-old"), and not what should happen, and its expected value, 180, is what the code returned when the test was written. A test whose answer was copied from the code's output can only ever agree with the code (Chapter 11).

Every tool passes: the tests pass, the types are right, and the coverage of `priceFor` is complete. Only reading the comment, the code and the test side by side finds it.

```ts
if (passenger.age < 16) return Math.round(adult / 2)
```

And test the rule at both ends, as Chapter 16 did with the fare bands, with expected values worked out from the rule:

```ts
test('a 15-year-old is still a child', () => {
  expect(priceFor('FPK', 'CRE', { age: 15 })).toBe(180)
})

test('a 16-year-old pays the adult fare', () => {
  expect(priceFor('FPK', 'CRE', { age: 16 })).toBe(360)
})
```

This library is published. The ticket machines and both neighbouring railways would have charged every 16-year-old half fare, from opening day.
:::

::: details Finding 5
**`apps/site/plugins/preview-banner.ts`: the banner has no `apply: 'serve'`.** The comment on lines 5 and 6 promises that the public site never shows it. A plugin with no `apply` runs in the dev server and in the build, so `transformIndexHtml` adds the banner to the built `index.html` too, and the public site would open on opening day with "Preview: these times are not final." across the top.

PORTER's note says "the preview banner is only for us", which is what the comment says, and what nobody checked. Pass 2 finds it: it is in `dist/index.html`, in plain text.

```ts
name: 'northern-heights:preview-banner',
apply: 'serve',
```

This is Chapter 18's lesson. `apply: 'serve'` keeps a plugin for the dev server out of the build. It could also be left out of `plugins` in the config when `command` is `'build'`, which does the same thing in a different file.
:::

::: details Finding 6
**`apps/site/src/fare-panel.ts`, line 9: a comment tells TypeScript not to check the next line, and the next line is wrong.** The comment says the fares library's types are out of date, and that the railcard is called `'senior-railcard'`. It is not. The library's `Railcard` type is right: the railcard is `'senior'`. The type checker said so, and was told to stop.

At run time, `DISCOUNT['senior-railcard']` is `undefined`, so the price is `NaN`, and the home page says:

```text
Senior railcard £NaN
```

`vp check` passed in pass 0 because it was told not to look, not because it looked. The search finds `@ts-`, and without the comment, the type check gives the answer:

```text
  x typescript(TS2322): Type '"senior-railcard"' is not assignable to type 'Railcard | undefined'.
    ,-[apps/site/src/fare-panel.ts:9:52]
  9 |   const senior = priceFor('FPK', 'CRE', { age: 67, railcard: 'senior-railcard' })
    :                                                    ^^^^^^^^
```

```ts
const senior = priceFor('FPK', 'CRE', { age: 67, railcard: 'senior' })
```

This is Chapter 22's lesson: search a change for `@ts-` and `disable`. And the root config can make the search unnecessary: `typescript/ban-ts-comment` in its `rules` makes `@ts-expect-error` without a description, and `@ts-ignore` always, an error. This one has a description, so it takes the rule's stricter setting to stop it:

```ts
rules: {
  'typescript/ban-ts-comment': ['error', { 'ts-expect-error': true }],
},
```
:::

::: details Cleared: hits that are correct
The search matches seven lines. Five belong to the findings. The other two, and some lines the search does not match, are correct:

- **`apps/site/src/main.ts` line 14** is the dynamic import, correctly written (Chapter 7). Finding 3 is `header.ts`'s fault, not this line's.
- **`apps/site/package.json` line 10**, `workspace:*` (Chapter 24). The site uses the fares library by its name, as built, the way its other users do. No `../../packages` import anywhere.
- **The root `package.json` line 6** builds before it checks, so `ready` works from a fresh clone, when the site's type check needs the library's `dist/` (Chapter 24).
- **`packages/fares/package.json`**: the `exports` map was written by hand, which Chapter 25 warned about, but it names `./dist/index.mjs`, which is what `vp pack` writes. Pass 0 built it. `exports: true` and `publint: true` in a `pack` block would keep it right, and are worth suggesting.
- **The root `vite.config.ts`** makes correctness rules errors, and turns on type checking (Chapter 22). Finding 6 got past it with a comment, which no setting there stops.
- **`apps/site/vite.config.ts` line 12**, `reportCompressedSize: false` (Chapter 30). It changes nothing that is shipped.
:::

## Fix it

Each finding has its own check. All six are in the same folder, and each check builds its own copy of the line, so they take a few seconds each.

```bash
npm run next
```

<Track ex="32.1" />
<Track ex="32.2" />
<Track ex="32.3" />
<Track ex="32.4" />
<Track ex="32.5" />
<Track ex="32.6" />

When all six are green, run `npx vp run ready` again, then build and preview the site. The build should print no warning, and the home page should show the poster, a countdown of the right length, three real fares and no banner.

:::: details The repaired files (try first)
::: code-group

<<< @/../solutions/ch32/northern-heights/apps/site/src/poster.ts{ts} [poster.ts]

<<< @/../solutions/ch32/northern-heights/apps/site/vite.config.ts{ts} [site/vite.config.ts]

<<< @/../solutions/ch32/northern-heights/apps/site/src/labels.ts{ts} [labels.ts]

<<< @/../solutions/ch32/northern-heights/apps/site/src/header.ts{ts} [header.ts]

<<< @/../solutions/ch32/northern-heights/apps/site/src/planner.ts{ts} [planner.ts]

<<< @/../solutions/ch32/northern-heights/packages/fares/src/price.ts{ts} [price.ts]

<<< @/../solutions/ch32/northern-heights/packages/fares/src/price.test.ts{ts} [price.test.ts]

<<< @/../solutions/ch32/northern-heights/apps/site/plugins/preview-banner.ts{ts} [preview-banner.ts]

<<< @/../solutions/ch32/northern-heights/apps/site/src/fare-panel.ts{ts} [fare-panel.ts]

:::
::::

## Write the verdict

Before you open the one below, write yours, for Edie: can the line open on the 14th, what must change first, and what would you ask for afterwards?

::: details A model verdict
**Not ready, and close.** Six defects, each a line or two to fix. Two must be fixed before anything else is published.

*Must fix before opening day:*

1. **The fares library charges 16-year-olds half fare** (`fares/src/price.ts` line 24), and its test says it should. It is published to the ticket machines and two other railways. Fix the code and the test, publish a new version, and tell both railways.
2. **The senior railcard fare shows as £NaN** (`site/src/fare-panel.ts` line 9). A comment silenced the type error that said so.
3. **The countdown says the line is already open** (`site/vite.config.ts` line 8).
4. **The public site shows the preview banner** (`site/plugins/preview-banner.ts`).
5. **The poster is a broken image** on the built site (`site/src/poster.ts` line 3).
6. **Every visitor downloads the whole opening-week timetable** (`site/src/header.ts` line 1), more than three times the size of the rest of the page. The build warned about it.

*Also raised, not blocking:*

- **Ban `@ts-expect-error` and `@ts-ignore`** with `typescript/ban-ts-comment` in the root config, and make build warnings fail CI: `INEFFECTIVE_DYNAMIC_IMPORT` was the only defect any tool reported, and the build passed with it.
- **The site has no tests.** A test of the countdown and of the fare panel would have caught Findings 2 and 6, and a test that builds the site and reads `dist/index.html` would have caught Finding 5.
- **Let `vp pack` write the fares library's `exports` map**, with `publint` (Chapter 25), before its next release.

*What was done well:* the monorepo is set up by the book. The site uses the library by name, the `ready` script works from a fresh clone, the check makes correctness errors fail and checks types, and the planner was meant to be lazy, with the right code to do it. The tools did their job. They were green because, for five of the six, nothing they look at was wrong.
:::

Look at which pass found what. Pass 0 found one defect, and the rest of the list passed every tool the railway has. Passes 1 and 2 found most of the others, by asking what the passenger gets and comparing it with what the comments promised. The tools are the floor of a review, not the ceiling: run them first, so that you do not spend your attention on what a machine can find, and then spend it on what a machine cannot.

## Logbook

::: logbook
<!-- #region logbook -->
- **Run the tools first, and read all of their output.** A warning in a passing build is a finding.
- **Green tools mean the tools found nothing.** Ask what they do not look at: the built page, the comments, the tests' expected values.
- **Compare the dev server with the built site.** Several defects show in only one of them.
- **Every `@ts-` comment in a change is a question:** what would the type checker say without it?
- **A defect in a shared library is a defect for all of its users.** Fix it, release it, and tell them.
<!-- #endregion logbook -->
:::

Next: [Capstone: an unfamiliar codebase](/part7/ch33-capstone), the last chapter, where the project is not the railway's, and the reviewer is you alone.
