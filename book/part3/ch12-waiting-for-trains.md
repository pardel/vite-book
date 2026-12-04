---
chapter: 12
---

# Waiting for trains

::: mission
The departure board does not know the answers yet when it asks the questions. It asks the signalling feed how late each train is, and the feed answers later. The platform countdown changes every fifteen seconds. Code like this is where tests most often lie: they finish before the thing they were checking has happened, and report success.

**You will learn:** how Vitest waits for an async test, how to check promises that resolve and promises that reject, how to make sure an assertion has run at all, and how fake timers let a test cover ten minutes in a millisecond.

**You will catch:** a test that finishes before its assertion runs, and the cancelled train it was supposed to report.
:::

## An async test

`minutesLate` asks the signalling feed how late a service is running. It returns a promise:

```ts
export async function minutesLate(service: string): Promise<number>
```

A test of it is an `async` function that awaits the answer:

```ts
test('the 07:15 is seven minutes late', async () => {
  expect(await minutesLate('07:15 LKQ')).toBe(7)
})
```

When a test function returns a promise (and every `async` function does), Vitest waits for it to settle before it decides the result. If it rejects, the test fails with that error. If it never settles, the test fails after **5 seconds**:

```text
TestTimeoutError: Test timed out in 5000ms.
```

A test that needs longer can say so with a third argument, `test(name, fn, 10_000)`, or the whole project can set `testTimeout`. Needing it is usually a sign the test is waiting for something real that it could fake instead, as you will see below.

## Promises that resolve, and promises that reject

`expect` can unwrap a promise for you:

```ts
await expect(minutesLate('07:15 LKQ')).resolves.toBe(7)
await expect(minutesLate('09:99 XYZ')).rejects.toThrow(RangeError)
```

`.rejects` is the way to test a failure. It fails the test if the promise **resolves**, which is exactly the case you need to catch. `toThrow` takes an error class (`RangeError`, or your own `CancelledError`), a piece of the message (`'No such service'`), or a regular expression.

Both must be awaited. They return a promise, and the check happens when it settles. Vitest 5 notices if you forget, and fails the test:

```text
Error: Promise returned by `expect(actual).resolves.toBe(expected)` was not awaited.
This assertion is asynchronous and must be awaited; otherwise, it is not guaranteed
to complete before the test finishes:
await expect(actual).resolves.toBe(expected)
```

The pattern to avoid is the one most people write first:

```ts
test('rejects a service the feed does not know', async () => {
  try {
    await minutesLate('09:99 XYZ')
  } catch (error) {
    expect(error).toBeInstanceOf(RangeError)
  }
})
```

If `minutesLate` stops rejecting, nothing is caught, the `expect` never runs, and a test with no failed assertions passes. The test checks the error only if there is one. `.rejects` checks that there is one.

<Quiz id="q-12-1">

`minutesLate('11:45 LKQ')` should reject with a `CancelledError`. A test says `await expect(minutesLate('11:45 LKQ')).rejects.toThrow()`, with nothing in the brackets. Someone changes the code so that it rejects with a `RangeError` instead. Does the test fail?

- [ ] Yes: the error is different
  - `toThrow()` with nothing in it only asks whether there was an error. There was.
- [x] No: any rejection passes `toThrow()`
  - The board treats the two errors differently: a cancelled train is shown as cancelled, an unknown one is a fault. Name the error you expect, `toThrow(CancelledError)`, so that the test notices which one it got.
- [ ] Only if the message changes too
  - With no argument, the message is not checked either.

</Quiz>

## Exercise: Late running

```bash
npm run next
```

<Track ex="12.1" />

Write the three tests in `live.test.ts`. As in Chapter 11, the check breaks `live.ts` one rule at a time, including one version where an unknown service quietly resolves to `0`.

## Did the assertion run?

The `try`/`catch` test passed with no assertions. Vitest can be told to treat that as a failure:

```ts
test('…', async () => {
  expect.hasAssertions()      // at least one expect must run
  // or
  expect.assertions(2)        // exactly two must run
  // …
})
```

If the test ends and the count is wrong, it fails:

```text
Error: expected any number of assertion, but got none
```

These are a safety net for tests whose assertions are inside callbacks, `catch` blocks or loops, where it is not obvious from reading the test that they will run. Prefer to write tests where it is obvious. A net is for the cases where you cannot.

## Fake timers

The platform countdown shows how long until a train leaves, and updates every 15 seconds:

```ts
startCountdown(departure, (text) => screen.textContent = text)
// "3 min" … "2 min" … "Due" … "Departed"
```

A test that waited for real would take minutes. **Fake timers** replace the clock: `setTimeout`, `setInterval` and `Date` stop following real time, and follow a clock the test moves by hand.

```ts
beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date(2027, 3, 3, 10, 12, 30))
})

afterEach(() => {
  vi.useRealTimers()
})

test('updates every 15 seconds', () => {
  const shown: string[] = []
  startCountdown(new Date(2027, 3, 3, 10, 15, 0), (text) => shown.push(text))
  vi.advanceTimersByTime(15_000)
  expect(shown).toEqual(['3 min', '3 min'])
})
```

- **`vi.setSystemTime(date)`** sets what `new Date()` and `Date.now()` return.
- **`vi.advanceTimersByTime(ms)`** moves the clock forward, and runs every timer that falls due on the way, in order. The clock reads the new time inside each callback.
- **`vi.runOnlyPendingTimers()`** runs the timers that are waiting now; **`vi.runAllTimers()`** keeps going until none are left (which never happens with an interval that nobody clears, so Vitest stops after 10,000 and fails).
- **`vi.useRealTimers()`** puts the real clock back.

The `afterEach` matters. Fake timers are not undone at the end of a test: the next test in the file still has them, and if it was written for the real clock, it now waits for ever. Undo what you set up, in the same file that set it up.

### Fake timers and promises

Fake timers stop `setTimeout` from firing by itself, and code that awaits something often uses `setTimeout` underneath. `minutesLate` waits 10 ms for the feed. With fake timers on, that wait never ends, and the test times out:

```ts
vi.useFakeTimers()
expect(await minutesLate('07:15 LKQ')).toBe(7)   // Test timed out in 5000ms.
```

Start the work, move the clock with the async version of the method, then await:

```ts
vi.useFakeTimers()
const late = minutesLate('07:15 LKQ')
await vi.advanceTimersByTimeAsync(10)
expect(await late).toBe(7)
```

`advanceTimersByTimeAsync` lets promises settle between timers, so code that awaits, then sets a timer, then awaits again keeps moving.

<Quiz id="q-12-2">

A test file turns on fake timers in its first test, and does not turn them off. The second test awaits `minutesLate`. What happens to the second test?

- [ ] It passes: each test starts with the real clock
  - Not in Vitest 5. Fake timers stay on until something turns them off.
- [x] It times out after 5 seconds
  - The feed's 10 ms wait is a fake timer now, and nothing advances the clock. The error is in the second test, but the mistake is in the first. An `afterEach(() => vi.useRealTimers())` keeps each test's clock its own.
- [ ] It fails at once with an error about fake timers
  - Nothing detects it. The promise waits, and the test runs out of time.

</Quiz>

## Exercise: The countdown

<Track ex="12.2" />

Write the four tests. The check breaks `countdown.ts` four ways, and also times your tests: they should take milliseconds, not minutes.

::: details Reference solutions (try first)
<<< @/../solutions/ch12/e01-late-running/src/live.test.ts

<<< @/../solutions/ch12/e02-countdown/src/countdown.test.ts
:::

## Patch review: the cancelled train

::: porter
I have added tests for the departure board. They cover the delay display and cancelled trains, they pass, and the whole file runs in under 200 milliseconds. I used `.then()` for the cancellation test, which keeps the test synchronous and avoids the overhead of `async`.
:::

On Saturday morning the 11:45 from Larkspur Quay was cancelled. The departure board at Larkspur Quay showed it as **On time** until 11:46. Twenty people waited on the platform for it.

Here is PORTER's `board.test.ts`. One line is wrong.

<Review id="r-12" flaw="10" nudge="When does the expect on line 11 run, and is the test still running then?">

```ts:line-numbers
import { expect, test } from 'vitest'
import { boardRows } from './board'

test('shows how late each train is', async () => {
  const rows = await boardRows(['07:15 LKQ', '10:15 LKQ'])
  expect(rows.map((row) => row.status)).toEqual(['7 min late', 'On time'])
})

test('shows a cancelled train as cancelled', () => {
  boardRows(['11:45 LKQ']).then((rows) => {
    expect(rows[0].status).toBe('Cancelled')
  })
})
```

<div class="verdict">

**Line 10 starts the work and does not wait for it.** The test function calls `boardRows`, attaches a callback, and returns `undefined`. To Vitest, a test that returns without throwing has passed. The callback with the assertion runs later, when the feed answers, by which time the test is over, and in this file, so is the run:

```text
 Test Files  1 passed (1)
      Tests  2 passed (2)
```

Nothing fails, nothing is printed, and the exit code is 0. Had it been checked, the assertion would have failed: `board.ts` catches **every** error from the feed, `CancelledError` included, and shows the train as `'On time'`.

Whether you ever see an error like this depends on timing. If a slower test followed in the same file, the late assertion might fail while that test was running, and Vitest would report it as an "unhandled error", attached to the wrong test. Run with `--detectAsyncLeaks` and Vitest waits for leftover work, and reports it: here, it finally shows the assertion failing. None of that is a substitute for a test that waits.

Await it:

```ts
test('shows a cancelled train as cancelled', async () => {
  const rows = await boardRows(['11:45 LKQ'])
  expect(rows[0].status).toBe('Cancelled')
})
```

`return boardRows(…).then(…)` also works, because Vitest waits for a returned promise. `await` is harder to get wrong.

Then the test fails, and the fix is in `board.ts`: show `'Cancelled'` for a `CancelledError`, and let every other error through rather than turning it into "On time". A board that does not know should not say a train is on time.

PORTER's reason was half right: a test can be synchronous. But a test that checks something asynchronous has to wait for it, and "avoids the overhead" was the overhead of finding out whether the test passed.

</div>
</Review>

```bash
npm run check 12.3
```

<Track ex="12.3" />

## Logbook

::: logbook
<!-- #region logbook -->
- **A test of async code must return or await every promise it checks.** A `.then()` that is neither returned nor awaited runs after the test has passed.
- **Test rejections with `await expect(…).rejects`, not `try`/`catch`.** The `catch` version passes when nothing is thrown.
- **Name the error you expect: `toThrow(CancelledError)`, not `toThrow()`.**
- **`expect.hasAssertions()` is a net for assertions inside callbacks and `catch` blocks.**
- **Fake timers stay on until turned off.** Look for `vi.useRealTimers()` in an `afterEach` wherever `vi.useFakeTimers()` appears.
- **Code that awaits a timer needs `advanceTimersByTimeAsync`** under fake timers, or it waits for ever.
- **A `catch` that turns every error into a normal answer hides the errors you meant to handle.**
<!-- #endregion logbook -->
:::

Next: [Dummy loads](/part3/ch13-dummy-loads), where tests stand in for the parts of the railway they cannot reach, and one stand-in stays in place after its test has gone.
