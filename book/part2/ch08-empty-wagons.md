---
chapter: 8
---

# Empty wagons

::: mission
The trust now has a shared kit of code that every app uses: station names, icons for the platform screens, sign lettering, the full fare table. Each page uses a little of it and ships all of it. Somewhere in the bundle are wagons with nothing in them, and the site is paying to haul them.

**You will learn:** how the bundler decides what to leave out, why a function call can keep code you never use, what a pure annotation promises, what `sideEffects` in `package.json` promises, and why barrel files have a reputation.

**You will catch:** a promise that was not true, and the platform display it emptied.
:::

## What tree-shaking is

**Tree-shaking** is leaving out code that cannot affect the program. The name is from shaking a tree so that the dead leaves fall off. Rolldown does it on every build, as part of bundling, and the minifier finishes the job inside each function.

It works because ES modules are static (Chapter 2). The bundler can see every `import` and `export` without running anything, so it can start from the entry, mark everything that is used, follow what that uses, and leave out the rest.

```ts
// stations.ts
export const STATIONS = ['Finsbury Park', 'Stroud Green']
export function unusedHelper() { return 'nobody calls this' }
```

If no module imports `unusedHelper`, it is not in the bundle. That much is easy. The hard part is the code that is not a declaration.

## Side effects

A **side effect** is anything a piece of code does besides produce a value: writing to a global, registering something, logging, changing the page. Code at the top level of a module runs when the module is first imported, so its side effects happen whether or not anyone uses the module's exports.

```ts
// icons.ts
const icons = new Map<string, string>()

export function registerIcon(name: string, svg: string): void {
  icons.set(name, svg)
}

registerIcon('platform', '<svg>…</svg>')
```

Suppose nothing imports anything from `icons.ts`. Can the bundler drop the call to `registerIcon`? You can see that it only fills a private map. The bundler does not try to see that: to know whether a call has side effects, it would have to analyse the function, everything the function calls, and every object it touches, and it would often have to give up. So it is careful: **a call to a function of yours stays in**, and so does everything the call uses. In this build, the icon is in the bundle, though nothing ever reads it.

This is what was left in a build where nothing used any of these:

```ts
export const TABLE = buildTable()                  // kept: buildTable() might do something
export const MAP = new Map([['k', 'v']])           // removed: the bundler knows Map is harmless
export const ARR = ['a'].map((s) => s)             // kept: .map() is a method call on an object
export const PURE = /* @__PURE__ */ buildTable()   // removed: see below
```

## Pure annotations

When you know a call has no side effects, you can say so:

```ts
export const FARE_TABLE = /* @__PURE__ */ buildFareTable()
```

The comment must be exactly that, immediately before the call. `/* #__PURE__ */` means the same. It tells the bundler: if nothing uses the result of this call, the call can go. Then nothing uses `buildFareTable` either, and that goes too, along with everything only it used.

If a function is always pure, you can mark the function instead of every call:

```ts
/* @__NO_SIDE_EFFECTS__ */
function buildFareTable(): string[][] { /* … */ }
```

An annotation is a promise. The bundler does not check it. If the function did have a side effect, that side effect would silently vanish from any build that did not use the result.

<Quiz id="q-8-1">

`export const DISPLAY = /* @__PURE__ */ connectToDisplay()` opens a connection to the platform screen. The page imports `DISPLAY` and uses it. What does the annotation change?

- [x] Nothing: the result is used, so the call is kept
  - A pure annotation only lets the bundler remove a call whose result is unused. Here it is used. The promise is still false, though, and any page that does not use `DISPLAY` would never connect.
- [ ] The call is removed, because it is marked pure
  - The bundler removes unused pure calls. This one is used.
- [ ] The build fails, because `connectToDisplay` has side effects
  - The bundler does not check annotations. That is what makes a wrong one dangerous.

</Quiz>

## Exercise: Pure arithmetic

```bash
npm run next
```

<Track ex="8.1" />

The website imports one small function from `fares.ts`, and gets the whole fare table with it. Leave the table out of the website without taking it away from the ticket office.

## `sideEffects` in `package.json`

A pure annotation is a promise about one call. A package can make a promise about whole modules:

```json
{
  "name": "@northern-heights/station-kit",
  "sideEffects": false
}
```

`"sideEffects": false` says: **no module in this package does anything when it is imported that matters if none of its exports are used.** With that promise, the bundler can skip a module whose exports are unused without reading its top-level code at all.

It can also be a list, of the files that do have side effects. Paths are relative to the `package.json`, and patterns are allowed:

```json
{
  "sideEffects": ["./src/polyfills.ts", "*.css"]
}
```

The field was invented by webpack, and Rolldown, Rollup and esbuild all read it. Most libraries on npm that care about size declare it. It applies to the folder its `package.json` is in, and everything below it, until another `package.json`.

Vite protects one thing from it: stylesheets. An `import './board.css'` is kept even in a package that says `"sideEffects": false`, because a stylesheet is never imported for its exports.

## Barrel files

The station kit is imported like this:

```ts
import { stationName } from './station-kit'
```

which means `station-kit/index.ts`:

```ts
export * from './names'
export * from './icons'
export * from './signs'
```

A module that only re-exports other modules is called a **barrel file**. Barrels make imports tidy, and they have a bad reputation, for two reasons.

- **In the build**, a barrel is harmless if every module behind it is side-effect free. If one is not, like `icons.ts` with its top-level `registerIcon` calls, importing anything through the barrel keeps that module too.
- **In the dev server**, there is no tree-shaking. Importing one name from a barrel makes the browser fetch every module the barrel re-exports, and everything they import. A barrel in front of a large library can turn one import into hundreds of requests.

The cure for the first is `sideEffects`. For the second, import from the module that defines the thing: `./station-kit/names`.

## Exercise: The station kit

<Track ex="8.2" />

The station codes page uses `stationName`, and ships every icon and the sign lettering with it. The kit's README says none of its modules does anything on import except fill its own tables. Turn that sentence into something the bundler can read.

::: details Reference solutions (try first)
<<< @/../solutions/ch08/e01-pure-arithmetic/src/fares.ts

<<< @/../solutions/ch08/e02-station-kit/src/station-kit/package.json
:::

## Patch review: side effects

::: porter
I noticed that the platform display's `package.json` did not declare `sideEffects`. Adding `"sideEffects": false` is a recommended best practice: it allows the bundler to tree-shake more aggressively and produces a smaller bundle. The bundle is now 240 bytes smaller.
:::

The bundle was smaller. On Monday morning, every platform display at Muswell Hill showed the time it was last updated, and nothing else.

Here is PORTER's `package.json`. One line is wrong.

<Review id="r-8" flaw="5" nudge="Read main.ts: does it import anything from departure-board.ts by name?">

```json:line-numbers
{
  "name": "northern-heights-platform-display",
  "private": true,
  "type": "module",
  "sideEffects": false
}
```

<div class="verdict">

**Line 5 promises something that is not true of `departure-board.ts`.**

`main.ts` starts with `import './departure-board'`. That import has no names in it: it is there only for what the module does when it runs, which is `customElements.define('departure-board', DepartureBoard)`. That is a side effect, and it is the whole point of the module.

`"sideEffects": false` told the bundler that no module in the package does anything worth keeping unless its exports are used. `departure-board.ts` has no exports in use, so the bundler, doing exactly what it was told, left it out. The `<departure-board>` element in the page was never defined, and a browser shows an unknown element as an empty one. The 240 bytes PORTER saved were the display.

Nothing warned, because nothing was broken from the bundler's point of view. `sideEffects` is a promise, like a pure annotation, and the bundler does not check it.

Name the module that has side effects:

```json
"sideEffects": ["./src/departure-board.ts"]
```

or leave the field out. For an application, as opposed to a library other people install, there is rarely much to gain from it.

</div>
</Review>

```bash
npm run check 8.3
```

<Track ex="8.3" />

<Quiz id="q-8-2">

Which of these imports is most at risk from a wrong `"sideEffects": false`?

- [ ] `import { formatTime } from './time'`
  - If `formatTime` is used, `time.ts` is kept, whatever the package says.
- [x] `import './polyfills'`
  - An import with no names is only ever there for its side effects. Under `"sideEffects": false`, the bundler is entitled to drop it, and a polyfill that is dropped fails only on the browsers that needed it.
- [ ] `import './board.css'`
  - Vite keeps stylesheets regardless of `sideEffects`.

</Quiz>

## Logbook

::: logbook
<!-- #region logbook -->
- **An import with no names (`import './x'`) is there for side effects.** Check that nothing marks its module side-effect free.
- **`"sideEffects": false` and `/* @__PURE__ */` are promises the bundler does not check.** Ask what each one promises, and whether it is true.
- **Top-level calls keep code alive.** When something unused is in the bundle, look for a call at the top of its module.
- **Barrels cost requests in the dev server, and keep any side-effecting module behind them in the build.** Import from the defining module when it matters.
- **A smaller bundle is not proof of a better one.** Check that the build still does what it did.
<!-- #endregion logbook -->
:::

Next: [Departures](/part2/ch09-departures), where the site goes onto a real server, and PORTER makes sure nobody ever sees a new version of it.
