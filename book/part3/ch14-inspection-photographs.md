---
chapter: 14
---

# Inspection photographs

::: mission
So far every test has called a function and checked what it returned. Passengers never see a return value: they see the departure board, they pick two stations on the fare finder, and they read the timetable in the poster case. This chapter tests those things the way the passenger meets them. It also covers the railway's oldest habit: photographing something when it is right, so that later you can tell if anything has changed.

**You will learn:** how to give tests a DOM with jsdom, how to find things on a page by role and label using Testing Library, how to act like a user with `user-event`, and how snapshot tests and inline snapshots work, including what `-u` really does.

**You will catch:** a snapshot that was updated to match the bug.
:::

## A page without a browser

The departure board is drawn by `drawBoard`, which builds a table with `document.createElement`. A test of it, run as it is, fails at once:

```text
ReferenceError: document is not defined
```

Vitest runs tests in **Node**, and Node has no `document`, no `window` and no HTML elements. The fix is not a browser. It is **jsdom**, a model of the DOM written in JavaScript, which Vitest can load into each test file:

```ts
/// <reference types="vitest/config" />
import { defineConfig } from 'vite'

export default defineConfig({
  test: {
    environment: 'jsdom',
  },
})
```

`jsdom` is a separate package (`npm install -D jsdom`; this course has it already). Vitest also supports `happy-dom`, which is faster and less complete. Either gives the test file a `document` to build pages in, with a `<body>` that starts empty.

If only some files need a DOM, leave the default as `node` and mark those files with a comment on the first line:

```ts
// @vitest-environment jsdom
```

jsdom is a model, not a browser. It has elements, events, forms and attributes, and it works out what a screen reader would announce. It has no layout: nothing has a size or a position, and nothing is ever hidden by CSS. Chapter 15 runs tests in a real browser for the things jsdom cannot see.

## Looking the way a passenger looks

Once there is a page, the test has to find things on it. `document.querySelector('td:nth-child(2)')` works, and breaks the day someone adds a column. **Testing Library** finds things the way a person does: by what they are and what they say.

```ts
import { screen, within } from '@testing-library/dom'

screen.getByRole('table', { name: 'Departures from Fernhaven' })
screen.getAllByRole('columnheader')               // the th cells
screen.getByRole('button', { name: 'Find fare' })
screen.getByLabelText('Child ticket')             // the input that label belongs to
screen.getByText('No more departures today')
within(table).getAllByRole('row')                 // only inside the table
```

`screen` searches the whole document. `within(element)` searches inside one element.

**Roles** come from the HTML. A `<table>` is a `table`, a `<th>` is a `columnheader`, a `<button>` is a `button`, and an `<output>` is a `status`. The **name** is what a screen reader would say for it: a table's caption, a button's text, an input's label. A test that finds a table by its name passes only if the table has a caption that names it, so it checks the page's accessibility as well.

Each query comes in three forms:

| Form | No match | More than one match |
| --- | --- | --- |
| `getBy…` | throws | throws |
| `queryBy…` | returns `null` | throws |
| `findBy…` | waits up to 1 s, then rejects | rejects |

Use `getBy` for things that must be there. Use `queryBy` only to check that something is **not** there: `expect(screen.queryByRole('table')).toBeNull()`. Use `findBy`, awaited, for something that appears later.

When `getBy` finds nothing, the error lists every role on the page and prints the page, which is usually enough to see what went wrong:

```text
TestingLibraryElementError: Unable to find an accessible element with the role "table"

Here are the accessible roles:

  paragraph:

  Name "":
  <p />

  --------------------------------------------------

<body>
  <p>
    No more departures today
  </p>
</body>
```

## Exercise: The board on screen

```bash
npm run next
```

<Track ex="14.1" />

Run the tests first and read the error. Then give the exercise a `vite.config.ts` with the jsdom environment, and replace the three `test.todo`s. The check breaks `board-view.ts` four ways. One of them builds the rows from strings of HTML, so the last test needs a status from the feed that looks like HTML.

## Acting like a passenger

The fare finder is a form: two lists, a tick box and a button. A test could set `select.value` and call `form.requestSubmit()`. A passenger does something different: they click, and a click sends a sequence of events (pointer, mouse, focus, change) that the page may respond to. **`user-event`** sends that sequence:

```ts
import userEvent from '@testing-library/user-event'

test('shows the fare between two stations', async () => {
  const user = userEvent.setup()
  await user.selectOptions(screen.getByLabelText('From'), 'Larkspur Quay')
  await user.selectOptions(screen.getByLabelText('To'), 'Brackenbridge Junction')
  await user.click(screen.getByRole('button', { name: 'Find fare' }))
  expect(screen.getByRole('status').textContent).toBe('£4.44')
})
```

- Call `userEvent.setup()` once per test, before the page's events start.
- Every action returns a promise. **Await each one**, for the same reasons as in Chapter 12.
- `user.click`, `user.type(input, 'Fern')`, `user.selectOptions(select, 'Fernhaven')`, `user.keyboard('{Enter}')` and `user.tab()` cover most of what a passenger does.

`user-event` also does only what a passenger could do. Clicking a disabled button does nothing, typing into a read-only input changes nothing, and clicking an element that CSS has made unclickable (`pointer-events: none`) throws an error. A test that sets `.value` directly would never find any of that out.

<Quiz id="q-14-1">

A test checks that the fare finder shows no fare before the button is pressed. Which line does it?

- [ ] `expect(screen.getByText('£')).toBeNull()`
  - `getByText` throws when nothing matches, so the test fails with "Unable to find an element" before `expect` ever sees `null`.
- [x] `expect(screen.getByRole('status').textContent).toBe('')`
  - The status area is always there. What should be missing is the text inside it. Find the element that must exist with `getBy`, then check what it says.
- [ ] `expect(screen.findByRole('status')).toBeTruthy()`
  - `findBy` returns a promise, and a promise is always truthy. This passes whatever the page shows.

</Quiz>

## Exercise: The fare finder

<Track ex="14.2" />

Write the three tests. The check breaks `fare-finder.ts` four ways: it ignores the tick box, it forgets the pence, it allows the same station twice, and it adds each new answer to the old one.

::: details Reference solutions (try first)
<<< @/../solutions/ch14/e01-board-on-screen/vite.config.ts

<<< @/../solutions/ch14/e01-board-on-screen/src/board-view.test.ts

<<< @/../solutions/ch14/e02-fare-finder/src/fare-finder.test.ts
:::

## Inspection photographs

After a bridge is repaired, an inspector photographs it. At the next inspection, they take the same photograph and compare. They do not need to know in advance what every rivet should look like: they need to notice anything that has changed.

A **snapshot test** does the same with a value:

```ts
test('prints the summer poster for Fernhaven', () => {
  expect(printPoster('Fernhaven', SUMMER)).toMatchSnapshot()
})
```

The first time it runs, there is no photograph, so Vitest **writes** one, to `src/__snapshots__/poster.test.ts.snap`, and the test passes:

```js
// Vitest Snapshot v1, https://vitest.dev/guide/snapshot.html

exports[`prints the summer poster for Fernhaven 1`] = `
"Summer departures from Fernhaven

 7:15  Brackenbridge Junction
 9:40  Brackenbridge Junction
10:15  Larkspur Quay"
`;
```

On every later run, it compares, and shows the difference if there is one:

```text
Error: Snapshot `prints the summer poster for Fernhaven 1` mismatched

- Expected
+ Received

  "Summer departures from Fernhaven

-  7:15  Brackenbridge Junction
+  7:15  Brackenbridge Junction (Saturdays)
```

The `.snap` file belongs in git, next to the test. It **is** the expected value. It is just one nobody typed.

### Inline snapshots

`toMatchInlineSnapshot()` keeps the photograph in the test file. Write it with empty brackets, run the tests, and Vitest writes the value into your source:

```ts
expect(printTimetable('Fernhaven', [])).toMatchInlineSnapshot(`
  "FERNHAVEN
  =========
  No departures

  Times are subject to change."
`)
```

For anything short, this is better: the expected value is in the test where the reader is, and it shows up in code review with the change that caused it.

### Updating, and who decides

When a snapshot no longer matches, there are two possibilities. The code is wrong, so fix the code. Or the code has changed on purpose, so update the photograph:

```bash
npx vitest run -u
```

`-u` (or `u` in watch mode) rewrites **every** failing snapshot to whatever the code produces now. It does not check anything. It means "what the code does is right": you are telling Vitest that, and Vitest believes you. After `-u`, read the change to the `.snap` file before you commit it, exactly as you would read a change to the code.

`-u` also removes photographs that no test takes any more. When a test is renamed, its old snapshot stays in the file, and Vitest says so:

```text
  Snapshots  1 written
             1 obsolete
```

### On the build server

A snapshot that nobody has written yet passes on your machine, because Vitest writes it. On a build server that would mean nothing is checked, so when the `CI` environment variable is set, as it is on GitHub Actions and most other services, Vitest **never writes snapshots**. A missing snapshot fails. So does an obsolete one:

```text
Error: Obsolete snapshots found when no snapshot update is expected.
```

Run `CI=true npx vitest run` to see what the build server will see. The checks in this chapter do.

### When to use them

Snapshots are good for output that is long, stable and readable, where writing the expected value by hand would be tedious and nobody would get it exactly right: a printed timetable, an error message, a generated config file. Read the first snapshot as carefully as a hand-written expectation, because that is what it becomes.

Snapshots are poor for anything that changes every run (dates, random IDs), and for large structures nobody reads, such as a whole page of HTML. A 300-line snapshot that fails on every change trains the team to press `u` without looking, and then it checks nothing. Where a rule matters, such as "departures in time order", write a test of that rule as well. A snapshot says "this is what it did". It cannot say why.

<Quiz id="q-14-2">

A snapshot test fails after you change the poster's heading, which you meant to change. You run `npx vitest run -u`. Vitest reports `Snapshots 3 updated`. You expected one. What do you do?

- [ ] Commit: all the tests pass now
  - They pass because `-u` made them pass. Two photographs changed that you did not mean to change.
- [x] Read the `.snap` diff before committing, and find out why the other two changed
  - Your change, or something that came with it, changed two other outputs. That might be fine, and it might be a bug. `git diff` on the `.snap` file shows exactly what changed.
- [ ] Run `-u` again to make sure
  - A second run has nothing left to update. It confirms only that the code still produces what was just written down.

</Quiz>

## Exercise: The printed timetable

<Track ex="14.3" />

`timetable.ts` prints the timetable for the poster case. Run the tests once and Vitest writes the first snapshot. Read it against the rules at the top of `timetable.ts`: if the code broke a rule, the snapshot would now record the broken version. Then replace the `test.todo` with an inline snapshot of a station with no departures.

The check runs with `CI=true`, so it compares your snapshots and does not write them.

::: details Reference solution (try first)
<<< @/../solutions/ch14/e03-printed-timetable/src/timetable.test.ts
:::

## Patch review: the summer poster

::: porter
The summer timetable started on Monday, and the new feed sends times without the leading zero ("7:15", not "07:15"). The poster snapshot test started failing after the switch. I ran `vitest -u` to update the snapshot to the new format, and all tests pass again.
:::

The Fernhaven poster went up on the Saturday. By Monday afternoon the station had eleven complaints, from people who had read the top of the poster, decided that the first train was at 10:15, and taken the bus to work, while the 7:15 and the 9:40 ran almost empty.

Here is the snapshot file PORTER's patch committed. One line shows the problem.

<Review id="r-14" flaw="9" nudge="Read the times from the top as a passenger would. Which train is first? Which is last?">

```js:line-numbers
// Vitest Snapshot v1, https://vitest.dev/guide/snapshot.html

exports[`prints the summer poster for Fernhaven 1`] = `
"Summer departures from Fernhaven

10:15  Larkspur Quay
13:30  Larkspur Quay
17:05  Brackenbridge Junction
 7:15  Brackenbridge Junction
 9:40  Brackenbridge Junction"
`;
```

<div class="verdict">

**Line 9: the 7:15 comes after the 17:05.** `byTime` sorts the departures by comparing the time **as text**, with `a.time.localeCompare(b.time)`. With the old feed, every time had two digits for the hour, so text order and time order were the same. With "7:15", text order compares the first character, and "1" comes before "7": `10:15`, `13:30`, `17:05`, then `7:15` and `9:40`.

The snapshot test did its job. It failed on Monday because the poster had changed. The change was the bug, and `-u` wrote the bug into the photograph. From then on the test checked that the poster stayed wrong.

The fix comes in three parts:

1. **Fix the sort.** Compare minutes after midnight, not text:

   ```ts
   function minutes(time: string): number {
     const [h, m] = time.split(':').map(Number)
     return h * 60 + m
   }
   // …
   return [...departures].sort((a, b) => minutes(a.time) - minutes(b.time))
   ```

2. **Run the tests.** The snapshot test fails, and the diff shows exactly the reordering you meant. Now `-u` is right, because you have read the diff and the new output is what you want.

3. **Test the rule, not only the picture.** A short test that `byTime` puts `7:15` before `10:15` says what matters, and it fails with a clear name if anyone breaks it again.

PORTER read the message "snapshot mismatched" as "the snapshot is out of date". Sometimes it is. A failing snapshot is a question: did you mean to change this? `-u` answers yes, and only a person who has read the diff can give that answer.

</div>
</Review>

```bash
npm run check 14.4
```

<Track ex="14.4" />

The check runs your tests with `CI=true`, against your `poster.ts` and against PORTER's. With PORTER's, they must fail.

::: details Reference solution (try first)
<<< @/../solutions/ch14/e04-porter-snapshot/src/poster.test.ts

<<< @/../solutions/ch14/e04-porter-snapshot/src/__snapshots__/poster.test.ts.snap{js}
:::

## Logbook

::: logbook
<!-- #region logbook -->
- **`document is not defined` means the test needs a DOM:** `environment: 'jsdom'` in the config, or `// @vitest-environment jsdom` at the top of the file.
- **Find elements by role, label and text, as a person would.** A test that finds a table by its caption also checks that it has one.
- **`getBy` for what must be there, `queryBy` for what must not, `findBy` (awaited) for what appears later.**
- **Use `user-event` and await every action.** It sends the events a real click or keypress would.
- **Snapshot files belong in git and in code review.** They are the expected values.
- **`-u` writes down whatever the code does now.** Read every `.snap` change before committing it.
- **On CI, snapshots are compared, never written:** missing and obsolete snapshots fail. `CI=true npx vitest run` shows what CI will see.
- **Where a rule matters, test the rule as well as the snapshot.**
- **Times, versions and numbers compared as text sort wrongly** as soon as they have different lengths.
<!-- #endregion logbook -->
:::

Next: [Real track](/part3/ch15-real-track), where tests leave jsdom for a real browser, and PORTER waits a fixed second for something that sometimes takes longer.
