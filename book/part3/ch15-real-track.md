---
chapter: 15
---

# Real track

::: mission
jsdom is a good model of a page, but it is not a page. It has no layout and no pixels, and nothing in it is ever hidden by a stylesheet. Some of the Northern Heights Line's faults live exactly there: a column that disappears on phones, a sign drawn in the wrong colour, a "Loading…" message that never goes away. This chapter runs tests on real track, in Chromium, driven by Playwright.

**You will learn:** how to turn on Vitest's browser mode, how locators and `expect.element` find things and wait for them, how to test at a phone's width, and how to compare screenshots of what the page draws.

**You will catch:** a test that waits a fixed second, and the fault it never had time to see.
:::

## Browser mode

In browser mode, Vitest starts a Vite dev server, opens a real browser, and runs each test file in a page in that browser. Your tests and the code under test are served by Vite exactly as the website is, CSS imports included, and run with the browser's own `document`, `window` and layout engine.

It needs a **provider**, the tool that starts and drives the browser. This course uses Playwright:

```bash
npm install -D @vitest/browser-playwright playwright
npx playwright install chromium
```

The second command downloads Chromium for Playwright to use. It is a few hundred megabytes, once per machine. (This course's packages are installed already; run the second command if you have not.)

Then switch it on in the config:

```ts
/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import { playwright } from '@vitest/browser-playwright'

export default defineConfig({
  test: {
    browser: {
      enabled: true,
      provider: playwright(),
      headless: true,
      instances: [{ browser: 'chromium' }],
    },
  },
})
```

- **`instances`** lists the browsers to run every test in. Playwright also has `firefox` and `webkit`, each installed with `npx playwright install`.
- **`headless: true`** runs the browser with no window. Leave it out while you are working and Vitest opens a window you can watch, and click around in when a test fails.

The run now labels each file with the browser it ran in:

```text
 ✓ |chromium| src/board-view.test.ts (3 tests) 214ms
```

Browser tests are slower to start than Node tests (a browser has to open), and every file still runs in its own page, isolated from the others. Most projects keep the bulk of their tests in Node and run only the ones that need a real page in a browser. Chapter 16 shows how one config does both.

## Locators

Browser tests import `page` from `vitest/browser`, and find things with **locators**:

```ts
import { page } from 'vitest/browser'

page.getByRole('columnheader', { name: 'Platform' })
page.getByText('7 min late')
page.getByLabelText('Child ticket')
page.getByRole('row').nth(2)          // the third row
```

These look like Testing Library's queries, and use the same roles and names. The difference is that a locator does not search when you create it. It is a description of what to find, and it searches each time it is used. That matters because the page may not be ready yet.

`expect.element` takes a locator and **retries** until the assertion passes or the test runs out of time:

```ts
await expect.element(page.getByText('7 min late')).toBeVisible()
await expect.element(page.getByRole('columnheader', { name: 'Platform' })).not.toBeVisible()
```

`toBeVisible` asks the browser: does this element have a size, and is it not hidden by `display`, `visibility` or `opacity`? jsdom cannot answer that question, because it never works out the layout.

Two details catch everyone once:

- **Hidden elements are not in the accessibility tree**, so `getByRole` does not find them, and `not.toBeVisible()` fails with "Cannot find element". To check that something is hidden, ask for it with `includeHidden: true`, or find it by text: `page.getByText('Platform')`.
- **A failing `expect.element` waits for the whole test timeout** before it gives up. In browser mode that is 15 seconds. A test that fails slowly is often a locator that matches nothing.

When a browser test fails, Vitest takes a screenshot of the page at that moment and tells you where it is:

```text
Failure screenshot:
  - .vitest/attachments/failure-screenshots/board.test.ts/chromium-shows-the-departures-once-the-feed-answers.png
```

## The size of the screen

`page.viewport(width, height)` resizes the page, and the browser lays it out again, media queries and all:

```ts
test('hides the platform on a phone', async () => {
  await page.viewport(375, 667)
  await expect.element(page.getByRole('columnheader', { name: 'Platform', includeHidden: true })).not.toBeVisible()
})
```

The size stays for the rest of the file unless you set it back. Set it in a `beforeEach`, so that each test starts on the same screen.

<Quiz id="q-15-1">

A stylesheet hides the Platform column below 600 pixels. A test in **jsdom** draws the board, and checks the column with `expect(getComputedStyle(platformHeading).display).toBe('none')`. What happens?

- [ ] It passes: jsdom reads the stylesheet
  - jsdom does read stylesheets, and applies a plain rule such as `.cancelled { display: none }`. It does not apply rules inside `@media`.
- [x] It fails: in jsdom the column is never hidden
  - jsdom does not lay out the page, and does not evaluate media queries: `@media (max-width: 600px)` never applies, whatever width it claims, and the computed `display` stays the default. In a browser, after `page.viewport(375, 667)`, it would be `none`.
- [ ] It throws: jsdom has no `getComputedStyle`
  - It has one, and it handles plain rules. It has no layout, and it skips media queries.

</Quiz>

## Exercise: The board on real track

```bash
npm run next
```

<Track ex="15.1" />

Give `vite.config.ts` its browser section, then write the two phone tests. The check changes `board.css` three ways. A test in jsdom would pass all three.

::: details Reference solution (try first)
<<< @/../solutions/ch15/e01-real-board/vite.config.ts

<<< @/../solutions/ch15/e01-real-board/src/board-view.test.ts
:::

## Photographs of the page

Chapter 14's snapshots recorded text. In a browser, Vitest can record pixels:

```ts
await expect(page.getByRole('region', { name: 'Platform 2' })).toMatchScreenshot('next-train')
```

The first run has nothing to compare with. It saves the screenshot as the **reference**, and, unlike a text snapshot, fails:

```text
No existing reference screenshot found; a new one was created. Review it before running tests again.
Reference screenshot:
  src/__screenshots__/sign.test.ts/next-train-chromium-linux.png
```

That is deliberate. A picture is not reviewed in a diff the way text is, so Vitest makes you look at it. Open it. If it is right, run the tests again, and they pass. Commit the picture with the test.

From then on, each run takes a new screenshot and compares it with the reference, pixel by pixel. If they differ, the test fails, and Vitest saves the new screenshot and a **diff image** that marks the changed pixels in red:

```text
Screenshot does not match the stored reference.
6961 pixels (ratio 0.95) differ.
Reference screenshot:
  src/__screenshots__/sign.test.ts/next-train-chromium-linux.png
Actual screenshot:
  .vitest/attachments/src/sign.test.ts/next-train-actual-chromium-linux.png
Diff image:
  .vitest/attachments/src/sign.test.ts/next-train-diff-chromium-linux.png
```

`-u` replaces the reference with the new screenshot, with the same warning as in Chapter 14: it means "the page as it is now is right".

Some things to know before you rely on them:

- **The reference belongs to one browser on one operating system.** The file name says which: `chromium-linux`. Fonts, antialiasing and colour handling differ between machines, so a reference made on a Mac will not match a screenshot taken on Linux. Teams usually make and check their references in one place, often the build server or a container, and use a font that comes with the project rather than whatever the machine has. The sign in this chapter loads its own font for that reason, and the test waits for `document.fonts.ready` before taking the picture.
- **Small differences pass.** Each pixel is allowed a little colour difference, so that antialiasing noise does not fail the test. A change from one dark green to a slightly different dark green can pass unnoticed. Screenshots catch things that look wrong to a person, not every change to the CSS.
- **Keep the picture small.** Photograph the sign, not the page. A full-page screenshot fails for every change anywhere, and soon everyone runs `-u` without looking.

<Quiz id="q-15-2">

Anwen made the reference screenshots for the platform sign on her Mac and committed them. The build server runs Linux. What happens there?

- [ ] The tests pass: the sign is the same
  - The sign is the same, but the reference is for `chromium-darwin`. On Linux, Vitest looks for `chromium-linux`.
- [x] The tests fail: there is no Linux reference, so Vitest saves one and fails
  - A missing reference always fails, so that someone looks at it. The usual fix is to make the references where they will be checked, for example in the same container the build server uses.
- [ ] The tests fail with a pixel difference
  - That would happen if the file names matched. They do not: each platform has its own reference.

</Quiz>

## Exercise: The platform sign

<Track ex="15.2" />

Photograph the sign in both tests. Run the tests once and look at the two pictures Vitest saves. Then run them again. The check looks for your saved pictures, then does what a team would do on its build server: it photographs the unchanged sign on its own machine, and compares against those photographs while it changes `sign.css` four ways, including the cancelled colour and the size of the platform number.

::: details Reference solution (try first)
<<< @/../solutions/ch15/e02-platform-sign/src/sign.test.ts
:::

## Patch review: the board that never stops loading

::: porter
I have added a browser test for the station board. The board shows the departures once the signalling feed has answered, which takes about 300 milliseconds, so the test waits a full second to be safe and then counts the rows. It passes every time on my machine.
:::

The build server failed PORTER's test once on Tuesday and twice on Thursday, and passed it on the rerun each time. The team started calling it "the flaky one" and rerunning without reading. Meanwhile at Stroud Green, passengers reported that the board said **Loading departures…** all day, above a full list of departures, and two of them had gone to ask the booking office whether the trains were running.

Here is PORTER's test. One line is wrong.

<Review id="r-15" flaw="7" nudge="How long does the feed take on the build server on a busy morning? What does this line do if it takes longer?">

```ts:line-numbers
import { expect, test } from 'vitest'
import { page } from 'vitest/browser'
import { mountBoard } from './board'

test('shows the departures once the feed answers', async () => {
  mountBoard(document.body)
  await new Promise((resolve) => setTimeout(resolve, 1000))
  expect(page.getByRole('row').elements()).toHaveLength(3)
})
```

<div class="verdict">

**Line 7 waits a fixed second, whatever is happening.** On PORTER's machine the feed answers in 300 milliseconds, so the test wastes 700. On a busy build server it sometimes takes longer than a second, and the test counts the rows before they exist:

```text
AssertionError: expected [] to have a length of 3 but got +0
```

A fixed wait is always wrong in one direction: too short and the test fails at random, too long and every run is slower than it needs to be, usually both on different machines. And a test that fails at random is worse than no test, because people learn to rerun it without reading it, as the team did.

Wait for the thing itself. `expect.element` retries until the third row is visible, however long that takes within the test's timeout, and moves on the moment it is:

```ts
test('shows the departures once the feed answers', async () => {
  mountBoard(document.body)
  await expect.element(page.getByRole('row').nth(2)).toBeVisible()
})
```

The second fault was hidden by the first. PORTER's test counted rows, and never looked at anything else on the screen. Add the test the board needed:

```ts
test('says it is loading until the feed answers', async () => {
  mountBoard(document.body)
  await expect.element(page.getByText('Loading departures…')).toBeVisible()
  await expect.element(page.getByRole('row').nth(2)).toBeVisible()
  await expect.element(page.getByText('Loading departures…')).not.toBeVisible()
})
```

It fails. `board.ts` sets `loading.hidden = true`, which is right, but `board.css` says `.loading { display: block }`, and a stylesheet rule beats the browser's own rule for `[hidden]`. The attribute is set, and the message stays on screen. jsdom would report the attribute and pass. Only a real browser shows what Stroud Green saw. Remove `display: block`: a paragraph is a block already.

</div>
</Review>

```bash
npm run check 15.3
```

<Track ex="15.3" />

The check runs your tests with the feed taking 2.5 seconds, and against PORTER's `board.css`.

::: details Reference solution (try first)
<<< @/../solutions/ch15/e03-porter-fixed-wait/src/board.test.ts
:::

## Logbook

::: logbook
<!-- #region logbook -->
- **Use a real browser for what jsdom cannot see:** layout, media queries, visibility, pixels.
- **Keep most tests in Node.** Browser tests are slower to start. Run in a browser only the tests that need one.
- **Wait for the thing, never for a number of milliseconds.** `expect.element` retries until it passes.
- **A test that fails at random teaches people to stop reading failures.** Fix it or delete it.
- **Hidden elements are left out of `getByRole`.** Use `includeHidden: true`, or `getByText`, to check that something is hidden.
- **Set the viewport in `beforeEach`**, so that each test starts on the same screen.
- **Look at every new reference screenshot before committing it.** Make and check references on one kind of machine, with a font the project provides.
- **A CSS `display` rule overrides the `hidden` attribute.**
<!-- #endregion logbook -->
:::

Next: [Track survey](/part3/ch16-track-survey), where Vitest measures which parts of the line the tests have run over, and PORTER leaves one part out of the survey.
