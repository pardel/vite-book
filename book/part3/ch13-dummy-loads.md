---
chapter: 13
---

# Dummy loads

::: mission
Before a new bridge carries passengers, it carries concrete blocks: a **dummy load** that weighs what a train weighs, and that nobody minds losing. The railway's code needs the same. The departure board talks to the signal box, the fares page talks to the ticketing company, and the announcer talks to the public address system. None of them can be reached from a test, and none of them should be.

**You will learn:** how to make a stand-in function and ask it what happened, how to replace a method with `vi.spyOn`, a whole module with `vi.mock`, and a global with `vi.stubGlobal`, why `vi.mock` moves itself to the top of the file, and how to put everything back afterwards.

**You will catch:** a stand-in left in place after its test, and two tests that only passed because of it.
:::

## Stand-ins

A **mock** (or test double, or stand-in) is a function or object that takes the place of a real one during a test. It does two jobs: it gives the code under test the answers you choose, and it remembers how it was called, so that the test can check.

`vi.fn()` makes one:

```ts
const say = vi.fn()
announce(rows, say)

expect(say).toHaveBeenCalledTimes(1)
expect(say).toHaveBeenCalledWith('The 07:15 to Alexandra Palace is delayed by 7 minutes.')
```

The announcer was written to take `say` as an argument, which is what made it easy to test: the test passes a stand-in, and the platform passes the real public address system. When you can arrange code like that, do: it needs no tools beyond `vi.fn()`.

A stand-in returns `undefined` unless you tell it otherwise:

| Tell it to | Write |
|---|---|
| Return a value | `.mockReturnValue(7)` |
| Return a value once, then go back to the default | `.mockReturnValueOnce(7)` |
| Resolve, or reject, a promise | `.mockResolvedValue(7)`, `.mockRejectedValue(new Error('…'))` (and the `Once` versions) |
| Run some code | `.mockImplementation((service) => …)` |

And ask it what happened:

| Matcher, or property | Checks |
|---|---|
| `toHaveBeenCalled()`, `not.toHaveBeenCalled()` | whether it was called at all |
| `toHaveBeenCalledTimes(2)` | how many times |
| `toHaveBeenCalledWith(a, b)` | that some call had these arguments |
| `toHaveBeenLastCalledWith(a, b)` | the last call's arguments |
| `.mock.calls` | every call's arguments, as an array of arrays |

## Exercise: The announcer

```bash
npm run next
```

<Track ex="13.1" />

Write the three tests, each with a stand-in for `say`. The check breaks `announcer.ts` four ways.

## Replacing a module: `vi.mock`

The departure board's `boardRows` does not take the feed as an argument. It imports it:

```ts
import { CancelledError, minutesLate } from './live'
```

and `minutesLate` makes a real request to the signal box. To test the board, the test has to change what `board.ts` gets when it imports `./live`. That is what `vi.mock` does:

```ts
import { boardRows } from './board'
import { CancelledError, minutesLate } from './live'

vi.mock('./live', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./live')>()),
  minutesLate: vi.fn(),
}))

test('shows a cancelled train as cancelled', async () => {
  vi.mocked(minutesLate).mockRejectedValueOnce(new CancelledError('11:45 FPK is cancelled'))
  expect(await boardRows(['11:45 FPK'])).toEqual([{ service: '11:45 FPK', status: 'Cancelled' }])
})
```

Every module in the test file that imports `./live`, `board.ts` included, now gets the replacement. The function you pass is a **factory**: it builds the replacement module. This one starts from the real module (`importOriginal`) and swaps one export, so `CancelledError` stays the real class. `vi.mocked(minutesLate)` changes nothing at run time: it tells TypeScript that `minutesLate` is now a stand-in, so that `.mockRejectedValueOnce` is allowed.

With no factory, `vi.mock('./live')` replaces **every** export with a stand-in, classes included. That is quick, and sometimes surprising: the replaced `CancelledError` is a stand-in class whose instances are not even `instanceof Error`.

### Why `vi.mock` moves

`vi.mock` is written below the imports, but it has to take effect before them: by the time `import { boardRows } from './board'` runs, `board.ts` must already get the replacement. So Vitest moves every `vi.mock` call to the top of the file before it runs the file. This is called **hoisting**.

It has one consequence that catches everyone once. The factory runs before anything else in the file, so it cannot use the file's own variables:

```ts
const SEVEN = 7
vi.mock('./live', () => ({ minutesLate: vi.fn().mockResolvedValue(SEVEN) }))
```

```text
Error: [vitest] There was an error when mocking a module. If you are using "vi.mock"
factory, make sure there are no top level variables inside, since this call is hoisted
to top of the file.
Caused by: ReferenceError: Cannot access 'SEVEN' before initialization
```

Either set the answer inside each test, as above, or create the value with `vi.hoisted(() => …)`, which is hoisted too.

A `vi.mock` applies to the whole test file, and only that file: every test file starts with real modules.

<Quiz id="q-13-1">

`board.test.ts` mocks `./live`. `planner.test.ts`, in the same project, imports `./live` and calls the real `minutesLate`. When both run, what does `planner.test.ts` get?

- [x] The real module
  - Each test file runs in isolation, with its own module graph. A `vi.mock` changes the imports of the file it is written in. If several files need the same stand-in, write it in each, or put it in a setup file (Chapter 16).
- [ ] The stand-in, if `board.test.ts` ran first
  - That would make results depend on the order of files. Vitest isolates files to prevent exactly that.
- [ ] An error: a module cannot be mocked in one file and real in another
  - It can, and usually is.

</Quiz>

## Exercise: The board, without the feed

<Track ex="13.2" />

The test file already replaces the feed. Write the four tests. The check runs them with the network switched off, so a test that reaches for the real signal box fails.

## Spies and globals

Sometimes the thing to replace is a method on an object that already exists, such as `fetch` on `globalThis`, or `Date.now`. `vi.spyOn` wraps it in place:

```ts
const fetch = vi.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json([{ to: 'APL', price: 300 }]))
await faresFrom('CRE')
expect(fetch).toHaveBeenCalledWith('https://tickets.northern-heights.example/api/fares?from=CRE')
```

Without a `mock…` call, a spy calls the real method and records the call. With one, it replaces it.

For a global that is a value rather than a method, `vi.stubGlobal('navigator', { onLine: false })` sets it, and `vi.stubEnv('VITE_TICKETS_API_URL', '…')` does the same for `import.meta.env`.

## Putting things back

Every stand-in in this chapter outlives its test unless something removes it. Vitest has three settings for that, and only one of them is on by default:

| Setting | After each test | Default |
|---|---|---|
| `clearMocks` | Forgets every stand-in's calls | **on** |
| `mockReset` | Also forgets what every stand-in was told to answer | off |
| `restoreMocks` | Puts every `vi.spyOn` back to the real method | off |
| `unstubGlobals`, `unstubEnvs` | Removes what `vi.stubGlobal` and `vi.stubEnv` set | off |

So by default, a spy that one test set to reject is still there, still rejecting, in the next test. Its list of calls is empty, which makes it look fresh. It is not.

Turn on what your tests need, in `vite.config.ts`:

```ts
test: {
  restoreMocks: true,
  unstubGlobals: true,
}
```

or undo things by hand in an `afterEach`, with `vi.restoreAllMocks()` and `vi.unstubAllGlobals()`. Either way, each test should set up every stand-in it relies on, in the test or in a `beforeEach`, and never rely on one left over from an earlier test.

<Quiz id="q-13-2">

A test file has `restoreMocks: true`. At the top of the file is `const say = vi.fn()`, and the first test calls `say.mockReturnValue('ok')`. What does `say()` return in the second test?

- [ ] `undefined`: `restoreMocks` resets every stand-in
  - `restoreMocks` puts back what `vi.spyOn` replaced. A `vi.fn()` replaced nothing, so there is nothing to put back.
- [x] `'ok'`: the answer it was given is still there
  - `mockReset: true`, or creating the stand-in inside each test or `beforeEach`, would give the second test a fresh one. Stand-ins shared between tests are shared state, with the same problems as any other.
- [ ] An error: the stand-in was restored
  - It is still a working stand-in, with its old answer.

</Quiz>

::: details Reference solutions (try first)
<<< @/../solutions/ch13/e01-announcer/src/announcer.test.ts

<<< @/../solutions/ch13/e02-board-without-feed/src/board.test.ts
:::

## Patch review: the leaking stand-in

::: porter
I have written tests for the fares page. They cover the ticketing site being down, today's fares, and the request itself. To keep the file short, I set up the `fetch` spy once, in the first test, and the other tests reuse it. Vitest clears mocks between tests by default, so each test starts with a clean spy. All three tests pass.
:::

Anwen moved the first test to the end of the file, to keep the error cases together. PORTER's other two tests failed, though she had not changed a line of them. She ran the third one on its own to see why, and it failed differently. On Monday, Tomasz asked why the ticketing company's logs had a request from her laptop with no ticket attached.

Here is PORTER's `tickets.test.ts`. One line is wrong.

<Review id="r-13" flaw="8" nudge="After the first test ends, what is fetch? Which tests rely on that?">

```ts:line-numbers
import { expect, test, vi } from 'vitest'
import { PRINTED_FARES } from './printed-fares'
import { faresFrom } from './tickets'

const TODAY = [{ to: 'APL', price: 300 }]

test('falls back to the printed fares when the ticketing site is down', async () => {
  vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('fetch failed'))
  expect(await faresFrom('CRE')).toEqual(PRINTED_FARES.CRE)
})

test("shows today's fares from the ticketing site", async () => {
  vi.mocked(fetch).mockResolvedValueOnce(Response.json(TODAY))
  expect(await faresFrom('CRE')).toEqual(TODAY)
})

test('asks the ticketing site for the right station', async () => {
  await faresFrom('SGR')
  expect(fetch).toHaveBeenCalledWith('https://tickets.northern-heights.example/api/fares?from=SGR')
})
```

<div class="verdict">

**Line 8 replaces `fetch` for the rest of the file, not for this test.** Nothing puts it back: the project does not set `restoreMocks`, and the test does not restore it. After the first test, `fetch` is still a spy, still set to reject.

The other two tests depend on that without saying so. Line 13 does not create a spy: it adjusts the one line 8 left behind. Line 18 calls `faresFrom` with no stand-in at all, and passes because the leftover spy answers.

So the file passes only in this order. Run a test alone, and the spy does not exist:

```text
TypeError: vi.mocked(...).mockResolvedValueOnce is not a function
TypeError: [Function fetch] is not a spy or a call to a spy!
```

and in the second case, `faresFrom` has already sent a real request to the ticketing site. Shuffle the order (`--sequence.shuffle`) and it fails the same way.

PORTER's reason was half right. Vitest does clear mocks between tests, by default: it forgets their **calls**. It does not forget what they were told to answer, and it does not put a spy back. A cleared spy looks new, which is why this is easy to miss.

Each test should create the stand-ins it uses, and the project should put spies back after every test:

```ts
test('asks the ticketing site for the right station', async () => {
  const fetch = vi.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json(TODAY))
  await faresFrom('SGR')
  expect(fetch).toHaveBeenCalledWith('https://tickets.northern-heights.example/api/fares?from=SGR')
})
```

```ts
// vite.config.ts
test: { restoreMocks: true }
```

</div>
</Review>

```bash
npm run check 13.3
```

<Track ex="13.3" />

The check runs your tests three ways: all together, each on its own, and in four shuffled orders, with the network switched off throughout.

## Logbook

::: logbook
<!-- #region logbook -->
- **Each test sets up every stand-in it relies on.** A test that uses a mock it did not create depends on the order of the file.
- **`clearMocks` (on by default) forgets calls, not answers.** Set `restoreMocks: true` to put spies back, and `unstubGlobals: true` for `vi.stubGlobal`.
- **Run a suspicious test on its own, and the file shuffled.** `npx vitest run -t "name"`, and `--sequence.shuffle`.
- **A `vi.mock` factory cannot use the file's variables:** it is hoisted above them. Set answers in the test, or use `vi.hoisted`.
- **Prefer passing a dependency in to mocking its module.** Code that takes `say` as an argument needs only `vi.fn()` to test.
- **A test that reaches the real network is not a unit test.** It is slow, it depends on the other end, and it may do something real.
<!-- #endregion logbook -->
:::

Next: [Inspection photographs](/part3/ch14-inspection-photographs), where tests look at what the page shows, and PORTER updates a photograph to match the damage.
