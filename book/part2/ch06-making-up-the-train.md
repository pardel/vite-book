---
chapter: 6
---

# Making up the train

::: mission
Part 1 was the shunting yard: the dev server, where carriages are moved about one at a time. Part 2 is the mainline, where the train is made up and sent out to real passengers. Before the trust's site goes in front of the public, you need to know what `vite build` actually puts in `dist/`, and how to make it suit the screens, servers and people it is going to.

**You will learn:** what happens between `vite build` and `dist/`, which tool does each step in Vite 8, how hashed names work, what source maps contain, what a build target does and does not do, and how a server that is not Vite finds Vite's files.

**You will catch:** a setting for a minifier that has not been running, and the passenger details it was meant to remove.
:::

## From source to `dist/`

Chapter 1 showed the build from the outside: `index.html` in, `dist/` out. Inside, it runs these steps:

1. **Read the entry.** The build starts from `index.html` (or whatever `input` says), finds its `<script type="module">`, and follows every `import` from there, building the whole module graph before anything is written.
2. **Transform each module.** TypeScript loses its types, JSX becomes function calls, and syntax newer than the build target is rewritten into older syntax.
3. **Bundle.** The modules are joined into **chunks**: as few files as the imports allow. Code that nothing uses is left out (Chapter 8).
4. **Minify.** Whitespace and comments go, names get shorter, and expressions are simplified.
5. **Write.** Each file gets a name with a hash in it, and `index.html` is rewritten to load them.

In Vite 8 three tools share that work:

| Tool | Does | Written in |
|---|---|---|
| **Rolldown** | Reading the graph, bundling, writing the chunks | Rust |
| **Oxc** | Transforming each module, and minifying the JavaScript (Rolldown runs it) | Rust |
| **Lightning CSS** | Minifying the CSS | Rust |

Before Vite 8 there were two different pipelines: esbuild for the dev server's transforms and the minifier, and Rollup, in JavaScript, for bundling. Vite 8 replaced both with Rolldown and Oxc, which is why it builds several times faster, and why configs and articles written for earlier versions are full of options called `esbuild`, `rollupOptions` and `terserOptions`. Some of those still work. Some of them now do nothing at all, without a word, and this chapter's patch review is about one of those.

::: compare If you have used webpack
webpack does all five steps itself, with a loader for each file type and a plugin for most of the rest, and minifies with Terser. Vite's build does the same steps with fewer moving parts: the transforms and the minifier are built in, and most projects need no loaders at all.
:::

## Reading `dist/`

This is the build of a small departure board, with `--minify false` so that the output can be read:

```text
dist/index.html                 0.41 kB │ gzip: 0.28 kB
dist/assets/index-BNi3SygZ.css  0.01 kB │ gzip: 0.03 kB
dist/assets/index-DJ_ZovKO.js   1.76 kB │ gzip: 0.78 kB
```

```js
// \0vite/modulepreload-polyfill.js
(function polyfill() {
  const relList = document.createElement("link").relList;
  if (relList && relList.supports && relList.supports("modulepreload")) return;
  // …
})();
// src/platforms.ts
var platforms = {
  "Brackenbridge Junction": 1,
  "Saltmarsh Halt": 2
};
function platformFor(destination) {
  const platform = platforms[destination];
  if (platform === void 0) throw new Error(`No platform is set for trains to ${destination}`);
  return platform;
}
// src/main.ts
var departures = [/* … */];
document.querySelector("#board").innerHTML = departures.map(/* … */).join("");
```

Three things to see:

- **The modules are not wrapped.** `platforms.ts` and `main.ts` are pasted into one scope, one after the other, dependencies first, with their `import` and `export` lines removed. This is called **scope hoisting**, and it is why a bundle is smaller and faster than the same modules loaded separately.
- **Vite added a module of its own.** The first function makes `<link rel="modulepreload">` work in the few browsers that do not support it. Chapter 7 is about what those links are for.
- **The types have gone.** Nothing checked them, either: as in Chapter 1, the build strips types and does not run the type checker.

Minified, the same file is 1.05 kB. The `gzip` column is the size after compression, which is closer to what a visitor downloads. Vite warns when a single chunk is over 500 kB before compression (`build.chunkSizeWarningLimit`), which on a phone connection is a long wait.

## Hashed names

`index-DJ_ZovKO.js` has a hash of its contents in its name. Build the same source twice and you get the same names; change one character, and the files it affects get new names.

That makes caching simple. A file called `index-DJ_ZovKO.js` will never have different contents, so a server can tell browsers to keep it for a year and never ask again. When the code changes, the new `index.html` points at a new name. Chapter 9 sets up exactly those caching rules.

<Quiz id="q-6-1">

You rebuild the site without changing anything. What happens to the file names in `dist/assets/`?

- [x] They are the same as last time
  - The names come from the contents, and the contents have not changed. Visitors who have the files cached keep using them.
- [ ] They all change, because the build time is part of the hash
  - That would throw away every visitor's cache on every deployment. The hash is of the contents only.
- [ ] Only `index.html` changes
  - `index.html` has no hash in its name, and its contents only change if the files it points at do.

</Quiz>

## Source maps

Minified code is hard to debug. When a departure screen throws an error, the stack trace says something like `at t (index-GC-othIO.js:1:812)`.

A **source map** is a JSON file that maps each position in the bundle back to a file, line and column in your source. Browser devtools and error trackers read them, and show `platforms.ts:9` instead. `build.sourcemap` turns them on:

| Value | Writes `.map` files | Adds `//# sourceMappingURL=…` to each bundle |
|---|---|---|
| `false` (default) | No | No |
| `true` | Yes | Yes, so any browser's devtools fetch the map |
| `'inline'` | No: the map is inside the bundle as a `data:` URL | Yes |
| `'hidden'` | Yes | No |

Look inside a map before you publish it:

```json
{"version":3,"file":"index-typd088j.js","names":[…],"sources":["../../src/platforms.ts","../../src/main.ts"],"sourcesContent":["const platforms …
```

`sourcesContent` is your **source code**, every file, comments and all. Publishing the maps publishes the source. That may be fine for an open-source site. When it is not, use `'hidden'`: the maps are written for your error tracker, the bundles do not point at them, and you leave the `.map` files out when you deploy.

## Exercise: The fault log

```bash
npm run next
```

<Track ex="6.1" />

The trust's error tracker needs source maps to make sense of reports from the departure screens. Passengers do not need them, and the trust would rather they did not have the source.

## Build targets

The build target says which browsers the bundle has to run in. The default, `'baseline-widely-available'`, means the browsers that were [Baseline Widely Available](https://web.dev/baseline) at the start of 2026: Chrome and Edge 111, Firefox 114 and Safari 16.4, or newer. Syntax newer than that is rewritten into something those browsers can parse.

You can set your own:

```ts
export default defineConfig({
  build: { target: 'chrome87' },
})
```

With that target, a class with a `static { }` block (Chrome 94) is rewritten into a class without one, using small helper functions that the build adds to the bundle: about a kilobyte, before compression. Syntax Chrome 87 already has, like `??=`, is left alone.

The target changes **syntax only**. It does not add methods or objects a browser is missing (that is a **polyfill**). If your code calls `array.at(-1)`, the bundle calls `array.at(-1)`, and Chrome 87, which got `.at()` in version 92, throws `TypeError: rows.at is not a function`. The build has no idea: `.at` is a property name, and any object could have one.

<Quiz id="q-6-2">

The bundle for a Chrome 87 kiosk uses `structuredClone()`, which arrived in Chrome 98. The target is `'chrome87'`. What does the build do?

- [ ] Replaces it with an equivalent that works in Chrome 87
  - That would be a polyfill, and the target does not add polyfills.
- [ ] Fails, because `structuredClone` is too new for the target
  - The build does not know what each browser's global functions are, and does not check.
- [x] Leaves the call alone, and the kiosk throws `structuredClone is not defined`
  - Targets rewrite syntax. For APIs, check the browser support yourself, and either avoid the API or add a polyfill for it.

</Quiz>

## Exercise: Fernhaven screens

<Track ex="6.2" />

The departure screens at Fernhaven are kiosks running Chrome 87, and the supplier cannot update them until next year. Make the board work there. The check looks for syntax and for one method.

## When Vite does not write the HTML

The ticket office's booking system belongs to the ticketing company, and its server writes every page. The trust provides the booking widget: one script and one stylesheet. The company's server needs to put those in its `<script>` and `<link>` tags, and it cannot guess names like `main-CYtoaxeY.js`.

Two settings handle this. With no `index.html`, the build starts from the script itself:

```ts
export default defineConfig({
  input: 'src/main.ts',
  build: { manifest: true },
})
```

And `build.manifest` writes `dist/.vite/manifest.json`, a map from each source entry to what it became:

```json
{
  "src/main.ts": {
    "file": "assets/main-CYtoaxeY.js",
    "name": "main",
    "src": "src/main.ts",
    "isEntry": true,
    "css": ["assets/main-Ce-iiXJZ.css"]
  }
}
```

The server reads that file once at startup, and writes the tags. This is how Vite is used with Rails, Laravel, Django and the rest: Vite builds the front end, and the back end's own templates load it through the manifest.

## Exercise: The ticket office

<Track ex="6.3" />

There is no `index.html` in this exercise, and the build currently fails because it is looking for one. `server-template.html` shows what the ticket office's server will do with the manifest.

::: details Reference solutions (try first)
<<< @/../solutions/ch06/e01-fault-log/vite.config.ts

<<< @/../solutions/ch06/e02-fernhaven-screens/vite.config.ts

<<< @/../solutions/ch06/e03-ticket-office/vite.config.ts
:::

## Patch review: the quiet console

::: porter
While debugging the railcard renewal page I added some console logging of the passenger record. To make sure it never reaches production, I have configured the minifier to strip `console` calls from the build. This is the standard approach, and the build succeeds without warnings.
:::

A week after the renewal page went live, Anwen opened the browser console to look at a layout problem. It was full of passengers' names, railcard numbers and email addresses.

Here is PORTER's `vite.config.ts`. One line is wrong.

<Review id="r-6" flaw="7" nudge="Which minifier does Vite 8 use, and does it read this setting?">

```ts:line-numbers
import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    // Strip console logging from production builds, so that passenger
    // details logged while debugging are never shipped.
    terserOptions: {
      compress: {
        drop_console: true,
      },
    },
  },
})
```

<div class="verdict">

**Line 7 configures Terser, and Vite is not running Terser.**

`terserOptions` are only read when `build.minify` is `'terser'`. Vite has not minified with Terser by default since 2021, when esbuild replaced it; in Vite 8 the default is Oxc. With any other minifier, the options are ignored, and nothing says so: the build succeeds, the logging stays, and the config tells the next reader that it does not.

The setting looked right because, for years, it was. That is the pattern to watch for in tooling code: an option that was correct for a tool that is no longer the one running.

The best fix is not in the config at all. Code that logs passenger records should not be committed, so remove the logging from `main.ts`. If you also want a safety net, the Vite 8 equivalent goes to Oxc's minifier, through Rolldown:

```ts
build: {
  rolldownOptions: {
    output: {
      minify: { compress: { dropConsole: true } },
    },
  },
},
```

Either way, delete `terserOptions`. A setting that does nothing is worse than no setting, because it is believed.

</div>
</Review>

```bash
npm run check 6.4
```

<Track ex="6.4" />

<Quiz id="q-6-3">

How could PORTER have found out that the option was being ignored?

- [ ] From a warning in the build output
  - There was none. Vite does not warn about options for a minifier it is not using.
- [ ] From the type checker, which marks the option as unknown
  - In this repository, it does: Terser is not installed, so Vite's types cannot describe its options, and the editor underlines `compress`. That is a useful hint. But in a project that has Terser installed for some other reason there is no underline, and the option still does nothing.
- [x] By searching the built files for the thing it was meant to remove
  - Building and then looking for `console.log` in `dist/assets/` takes seconds. When a setting is meant to change the output, check the output.

</Quiz>

## Logbook

::: logbook
<!-- #region logbook -->
- **A setting meant to change the build is only proven by the build.** Look in `dist/` for what it was supposed to add or remove.
- **`terserOptions`, `esbuild` and `rollupOptions` are signs of a config written for an older Vite.** Ask which tool each option is for, and whether that tool still runs.
- **Source maps contain the source.** `sourcemap: true` publishes it; `'hidden'` writes the maps without pointing browsers at them.
- **A build target lowers syntax, not APIs.** Check browser support for every method and global a page calls, or add a polyfill.
- **Hashed names come from contents**, so the same source builds the same names, and a changed file is a new name.
- **A server that is not Vite finds Vite's files through `build.manifest`.**
<!-- #endregion logbook -->
:::

Next: [Junctions](/part2/ch07-junctions), where the site is split into pieces that load when they are needed, and one import puts the pieces back together.
