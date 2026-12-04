---
chapter: 4
---

# Changing carriages

::: mission
The ticket office is using the website while you work on it. Every time you save, the page reloads, and the clerk loses what they had typed. Anwen's head count goes back to zero. On reopening day, nobody will thank you for that.

**You will learn:** what the dev server does when you save a file, how it decides between updating a page and reloading it, and how to write modules that can be replaced while the page is running.

**You will catch:** a platform countdown that runs faster every time anybody saves the file.
:::

## What happens when you save

In Chapter 1 the dev server updated the departure board when you saved, without reloading. That is **hot module replacement** (HMR): swapping one module for a new version while the page keeps running, the way a train can have a carriage changed at a station without the passengers getting off the rest of it.

When you save a file, this happens:

1. The dev server's file watcher sees the change.
2. It finds the module for that file in its **module graph**: the map of which module imports which, built up as the browser asked for them.
3. It walks up the graph, from the changed module to the modules that import it, looking for modules that have said they can accept an update. Those are **HMR boundaries**.
4. If every path up from the changed module reaches a boundary, it sends the browser an `update` message over a WebSocket, naming the boundaries. The browser imports fresh copies of the changed modules (with a `?t=` timestamp on the URL, so it gets new ones) and hands them to the boundaries.
5. If any path reaches the top of the graph without a boundary, there is nothing that knows how to swap the module in, and it sends `full-reload` instead.

Nothing is a boundary unless something says so. So in a project of plain TypeScript modules, every save reloads the page. The exceptions are the ones you have already met:

- **Stylesheets.** The module Vite makes for a CSS import accepts its own updates, by replacing the `<style>` element. That is why a change to a stylesheet does not reload. CSS modules are the exception: their class names are exports, so a change to one goes up to the module that imports it, like any other module.
- **Framework components.** The plugins for React, Vue, Svelte and the rest add the accept calls to every component for you. That is how a React component keeps its state while you edit it.

::: compare If you have used webpack
webpack's HMR has the same model: `module.hot.accept()` in place of `import.meta.hot.accept()`, and the same walk up the graph to a boundary. React's Fast Refresh is the same in both: a plugin adds the boundaries. What differs is the cost of an update. webpack rebuilds a bundle; the Vite dev server transforms one file.
:::

## Boundaries

The ticket office page has three modules:

```
main.ts  ──imports──▶  fares.ts
   └─────imports──▶  render.ts
```

`fares.ts` is the fare table, which the office changes often. `render.ts` draws a table of fares into an element. `main.ts` calls one with the other.

`import.meta.hot` is the HMR API, and `import.meta.hot.accept` declares a boundary. There are two forms.

```ts
// In main.ts: "I can take new versions of ./fares."
import.meta.hot.accept('./fares', (updated) => {
  renderFares(table, updated.fares)
})

// In any module: "I can take new versions of myself."
import.meta.hot.accept()
```

With the first, saving `fares.ts` reaches `main.ts`, which accepts it: the callback runs with the new module, and the page is not reloaded. Saving `render.ts` walks up to `main.ts` too, but `main.ts` only accepted `./fares`, so the page reloads.

With the second, a **self-accepting** module, the new version of the module simply runs, from the top, in place of the old one.

`import.meta.hot` only exists in the dev server. Wrap every use in `if (import.meta.hot)`. In a build, `import.meta.hot` is `undefined`, and the whole `if` block is removed: none of it reaches production.

<Quiz id="q-4-1">

`main.ts` accepts updates to `./fares` and nothing else. Which of these saves reloads the page?

- [ ] Saving `fares.ts`
  - `main.ts` accepts it, so it is an update: the callback runs with the new fares.
- [x] Saving `render.ts`
  - The walk from `render.ts` reaches `main.ts`, which does not accept `./render`, and then the top of the graph. No boundary, so the page reloads.
- [ ] Saving a plain stylesheet (not a CSS module) that `main.ts` imports
  - Plain stylesheets accept their own updates. The walk stops at the stylesheet itself.

</Quiz>

## Exercise: The fare table

```bash
npm run next
```

<Track ex="4.1" />

Open it with `npm run yard 4.1`, type a name into the form, then change a fare in `fares.ts` and save. The form empties. Make `main.ts` accept updates to `./fares`, so the table is redrawn and the form keeps what you typed.

The check runs a real dev server and sends the same hot updates that saving would, so it can tell an update from a reload.

## State does not survive a new version

A self-accepting module runs again from the top when it is replaced. Every variable in it starts again.

Anwen's head count is a self-accepting module. Its count is a variable, `let count = 0`. Change the colour of the display, save, and the count is zero.

The API has a place to keep things between versions:

- `import.meta.hot.data` is an object that belongs to the module, not to a version of it. The new version gets the same object the old one had.
- `import.meta.hot.dispose(callback)` registers a callback that runs in the **old** version, just before the new version replaces it. It receives `data`.

So the old version writes into `data` on its way out, and the new version reads from it on its way in:

```ts
let count: number = import.meta.hot?.data.count ?? 0

if (import.meta.hot) {
  import.meta.hot.dispose((data) => {
    data.count = count
  })
  import.meta.hot.accept()
}
```

`dispose` is also where a module stops anything it started: timers, event listeners, open connections. The old version is not unloaded. It is only no longer the one being imported, and anything it set running keeps running.

### What accepting does not do

When a self-accepting module is replaced, the modules that import it are not. They still hold the bindings they imported from the **old** version. If `main.ts` imported a `board()` function from the head count, it would go on calling the old `board()`, which updates the old `count`, after every save.

That is why the head count wires up its own buttons, with `onclick =`, which replaces the old handler instead of adding a second one. A self-accepting module works best when it owns all of its effects on the page.

## Exercise: Head count

<Track ex="4.2" />

Keep the count across saves with `hot.data` and `dispose`. The check presses the buttons, saves the file three times, and expects the display to have kept count.

<Quiz id="q-4-2">

PORTER tidies up the accept call:

```ts
if (import.meta.hot) {
  const hot = import.meta.hot
  hot.accept()
}
```

What happens when the file is saved now?

- [ ] The same as before: it is the same function
  - It would be, at run time. But the dev server decides which modules are boundaries before anything runs, by reading the source.
- [x] The page reloads, without an error
  - Vite finds boundaries by looking for the text `import.meta.hot.accept(` in the transformed source. Aliased, the call still runs, but the dev server has already decided that the module accepts nothing, and sends `full-reload`.
- [ ] The build fails
  - The build removes the whole block, so it never sees it.

</Quiz>

::: details Reference solutions (try first)
<<< @/../solutions/ch04/e01-fare-table/src/main.ts

<<< @/../solutions/ch04/e02-head-count/src/tally.ts
:::

## Patch review: the countdown

::: porter
I have added a countdown to the next departure for the platform displays. The module accepts its own updates, and I keep the countdown's state in `hot.data`, so that it survives a save. I have tested it in the dev server and it counts down correctly.
:::

Wilf left the dev server running on the platform display while the team adjusted the layout. By lunchtime the countdown was dropping three seconds every second, and the 10:15 was due before the 10:05 had left.

Here is PORTER's `src/countdown.ts`. One line is wrong.

<Review id="r-4" flaw="14" nudge="When the new version of this module starts, what is the old one still doing?">

```ts:line-numbers
// The countdown to the next departure, for the platform display.
// The state is kept in hot.data, so the countdown survives a save.
const state: { secondsLeft: number } = import.meta.hot?.data.state ?? { secondsLeft: 300 }
if (import.meta.hot) import.meta.hot.data.state = state

const display = document.querySelector('#countdown')!

function show(): void {
  const minutes = Math.floor(state.secondsLeft / 60)
  const seconds = String(state.secondsLeft % 60).padStart(2, '0')
  display.textContent = `Next train in ${minutes}:${seconds}`
}

setInterval(() => {
  if (state.secondsLeft > 0) state.secondsLeft--
  show()
}, 1000)

show()

if (import.meta.hot) {
  import.meta.hot.accept()
}
```

<div class="verdict">

**Line 14 starts an interval that nothing ever stops.**

Each save runs the module again, and each run starts another interval. The old ones are not stopped: replacing a module does not unload it. After two saves there are three intervals, and because PORTER kept the state in `hot.data`, all three decrement the **same** `state.secondsLeft`. The countdown runs at three times the speed.

PORTER tested a single page load, where there is one interval and the countdown is right. The bug is only in the dev server, after a save, which is why a hot module needs to be tried by saving it.

The fix is to keep the interval's handle and stop it in `dispose`:

```ts
const timer = setInterval(() => {
  if (state.secondsLeft > 0) state.secondsLeft--
  show()
}, 1000)

if (import.meta.hot) {
  import.meta.hot.dispose(() => clearInterval(timer))
  import.meta.hot.accept()
}
```

The production build was never affected: there is no HMR in a build. But a bug that makes the dev server lie wastes the time of everyone who uses it.

</div>
</Review>

```bash
npm run check 4.3
```

<Track ex="4.3" />

<Quiz id="q-4-3">

Suppose PORTER had **not** kept the state in `hot.data`, so that each version started its own `secondsLeft` at 300. What would the display have done after a few saves?

- [ ] Counted down correctly, because each interval has its own state
  - Each does, but they all write to the same element.
- [x] Flickered between several different countdowns, one for each version still running
  - Every interval writes its own `secondsLeft` into the same element, once a second each. The display shows whichever wrote last. The leak is the same; only the symptom changes.
- [ ] Shown 5:00, because the new version resets it
  - The new version does reset its own countdown, but the old versions keep running and overwriting it.

</Quiz>

## Logbook

::: logbook
<!-- #region logbook -->
- **A module that calls `import.meta.hot.accept()` must clean up after itself.** For every `setInterval`, `addEventListener`, subscription or connection it starts, look for the `dispose` that stops it.
- **State kept in `hot.data` is shared by every version of the module still running.** That makes a leak worse, not better.
- **Write `import.meta.hot.accept(` literally.** The dev server finds boundaries by reading the source; an aliased call is a full reload.
- **Importers keep the old version's exports.** A self-accepting module should own its effects, or its importer should accept it and take the new exports from the callback.
- **Wrap HMR code in `if (import.meta.hot)`.** It is removed from the build, so it costs nothing in production.
- **Test hot code by saving it.** A single page load tests none of it.
<!-- #endregion logbook -->
:::

Next: [The driver's cab](/part1/ch05-the-drivers-cab), where the site learns the difference between the test server and the real one, and PORTER puts the ticketing system's secret key in every visitor's browser.
