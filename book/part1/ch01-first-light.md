---
chapter: 1
---

# First light

::: mission
The departure boards at Finsbury Park are dark. By the end of this session one of them shows today's trains, the website has a second page, and you know why the site PORTER set up never gets past "Loading".

**You will learn:** what Vite is, why `index.html` sits at the top of a project, what the dev server does with each request, how a build differs, and where configuration goes.

**You will catch:** a page that works in the dev server and is broken in production.
:::

## Vite in one minute

Vite (French for "quick", said like *veet*) is two tools that share one configuration:

- a **dev server**, which serves your source files to the browser while you work, converting each one on request, and pushes changes to the page as you save;
- a **build command**, which bundles everything with **Rolldown** into a few optimised files for production.

| Command | What it does |
|---|---|
| `vite` | Starts the dev server, by default at `http://localhost:5173`. Also `vite dev`. |
| `vite build` | Builds for production into `dist/`. |
| `vite preview` | Serves `dist/` at `http://localhost:4173`, so you can try the build. |

That is the whole interface for most projects. The rest of this course is about what happens inside those three commands, and how to change it.

::: compare If you have used webpack or Create React App
webpack, and Create React App on top of it, bundle the whole application before the dev server can show the first page, and rebundle part of it on every save. Vite's dev server does not bundle your code at all. It hands the browser one module at a time and lets the browser's own `import` support link them together. That is where the speed comes from, and also where most of the surprises in this chapter come from.
:::

## The front door is `index.html`

In a Vite project, `index.html` lives at the top of the project, not tucked away in a `public/` folder. Open `exercises/ch01/e01-departure-line/index.html`:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Finsbury Park · Departures</title>
  </head>
  <body>
    <main class="board">
      <h1>Finsbury Park <span>Departures</span></h1>
      <pre id="departures">The board is warming up…</pre>
    </main>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
```

Vite treats this file as **source code**. It is the entry point: Vite reads it, finds `<script type="module" src="/src/main.ts">`, and follows the imports from there. Everything your page uses is reachable from this file. The folder that holds it is the **project root**, and paths that start with `/`, like `/src/main.ts`, are relative to that root.

Notice what is not here. There is no bundle file, no `%PUBLIC_URL%` placeholder, and the script points at a TypeScript file that no browser can run. Vite deals with all three.

## The yard: what the dev server does

Start the dev server for this exercise:

```bash
npm run yard 1.1
```

That runs `npx vite` in the exercise's folder and opens your browser:

```text
  VITE v8.4.1  ready in 178 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

The board shows an error for now, because the functions it needs are yours to write. Leave the server running and open the browser's developer tools, on the **Network** tab, then reload.

The browser asks for `/`. Vite sends `index.html` with one line added at the top of `<head>`:

```html
<script type="module" src="/@vite/client"></script>
```

That is Vite's client: a small script that keeps a connection open to the dev server, so it can be told when files change. Chapter 4 is about what it does with that connection.

The browser then reads `<script type="module" src="/src/main.ts">` and asks for `/src/main.ts`. Vite reads the file from disk, **transforms** it, and sends back JavaScript. Here is the first part of what the browser receives:

```js
// The departure board page. You do not need to change this file:
// it uses your functions from departure.ts.
import { formatDeparture } from "/src/departure.ts";
import "/src/style.css";
/** "HH:MM" for a time `minutes` from now. */
function clock(minutesFromNow = 0) {
	const at = new Date(Date.now() + minutesFromNow * 6e4);
	return at.toTimeString().slice(0, 5);
}
```

Compare it with `src/main.ts` in your editor. Three things changed:

1. **The types are gone.** `minutesFromNow = 0` had no annotation, but the import line had `type Departure` and the file had `departures: Departure[]`. Vite uses the **Oxc** transformer to strip TypeScript syntax, file by file.
2. **The import paths are rewritten.** `'./departure'` became `"/src/departure.ts"`: a URL the browser can request. Browsers cannot guess file extensions, so Vite resolves each import to a real file and writes its URL into the code.
3. **Everything else is untouched.** No bundling, no wrapping. The output is your code, minus the types.

The browser runs this module, sees the two imports, and asks for `/src/departure.ts` and `/src/style.css`. Each one is transformed the same way, at the moment it is requested. In the Network tab you will see one request per module.

That is the dev server's whole design. It does no work in advance: a project with four hundred modules starts as quickly as one with four, and each module costs something only when the browser first asks for it. A railway yard works the same way. Carriages are moved one at a time, when they are needed, and nobody couples a whole train together to shift one van.

<Quiz id="q-1-1">

The station website grows to 400 modules. What does `vite` do when you start the dev server?

- [ ] It bundles all 400 into one file, then starts serving
  - That is how webpack's dev server works. Vite does not bundle your source code in development at all.
- [ ] It transforms all 400 to JavaScript, then starts serving
  - Vite transforms nothing in advance. A module is transformed the first time the browser asks for it, then cached until the file changes.
- [x] It starts serving straight away, and transforms each module the first time the browser requests it
  - The browser drives the work by following imports. Modules that the current page never imports are never transformed at all.

</Quiz>

### Types are stripped, not checked

Point 1 above deserves a second look, because it surprises people. Vite removes TypeScript syntax. It does not check it.

<Quiz id="q-1-2">

You save `src/main.ts` with this line in it:

```ts
const platform: number = 'two'
```

What happens in the browser?

- [ ] The dev server shows a type error overlay and refuses to serve the file
  - The dev server only reports errors that stop it producing JavaScript, such as a syntax error. This line is valid syntax.
- [x] The page runs, and `platform` is the string `'two'`
  - The annotation is stripped and the rest runs as JavaScript. Your editor underlines the line, but neither `vite` nor `vite build` checks types. Type checking needs the whole program at once, which is the opposite of transforming one file at a time.
- [ ] The page runs, and `platform` is `NaN`
  - Nothing converts the value. Removing `: number` leaves `const platform = 'two'`.

</Quiz>

Type checking is a separate job, done by your editor while you type and by a separate command before a build: `tsc --noEmit` today, and `vp check` once you meet Vite+ in Part 5. A project that only runs `vite build` has never had its types checked.

## The mainline: what the build does

Stop the dev server with <kbd>Ctrl</kbd>+<kbd>C</kbd>. In production you do not want one request per module: four hundred round trips on a slow connection would take far too long. So `vite build` does the opposite of the dev server. It starts at `index.html`, follows every import, and couples everything into a few files.

Once you have finished exercise 1.1, this is what building it prints:

```text
vite v8.4.1 building client environment for production...
transforming...
✓ 6 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                 0.53 kB │ gzip: 0.34 kB
dist/assets/index-C7e-luBq.css  0.56 kB │ gzip: 0.36 kB
dist/assets/index-ikeky2PG.js   1.45 kB │ gzip: 0.78 kB

✓ built in 145ms
```

`main.ts` and `departure.ts` are now one JavaScript file. The CSS has been pulled out into its own file. Both names contain a **hash** of their contents (`C7e-luBq`), so a browser can cache them forever: when the content changes, the name changes too. And `dist/index.html` has been rewritten to point at them:

```html
<script type="module" crossorigin src="/assets/index-ikeky2PG.js"></script>
<link rel="stylesheet" crossorigin href="/assets/index-C7e-luBq.css">
```

The bundler is **Rolldown**, written in Rust by the same team as Vite. Since Vite 8 it does every job that used to be split between two tools: older versions used esbuild in development and Rollup for production builds. You will meet Rolldown properly in Part 2.

To try the build, serve `dist/` with `vite preview`. It is a small static server for checking your build locally; it is not meant to serve real traffic.

Here is the most important idea in this chapter. **The dev server and the build are two different pipelines.** They share your config and your source, and they are designed to behave the same, but they do not run the same code. The dev server reads files on request and leaves linking to the browser. The build reads the entry points and bundles from there. Something that works in one can fail in the other, and the only way to know is to try both.

::: details Predict: what happens to an HTML file the build was not told about?
Exercise 1.2 has two pages: `index.html` and `timetable.html`. In the dev server both work, because the dev server serves any HTML file in the root, the way a plain web server would: `/timetable.html` is just a file.

The build is different. It starts from its **entry points**, and by default there is exactly one: `index.html`. Nothing imports `timetable.html`, so the build never sees it, and `dist/` has no timetable. No error, no warning. The page is simply not there.
:::

## Configuration

Vite needs no configuration for a single-page site. When you do need some, it goes in `vite.config.ts` in the project root:

```ts
import { defineConfig } from 'vite'

export default defineConfig({
  input: {
    main: 'index.html',
    timetable: 'timetable.html',
  },
})
```

`defineConfig` does nothing at run time. It exists so your editor knows the type of the object and can autocomplete every option. Vite bundles the config file with Rolldown before running it, which is why it can be TypeScript and can import other files.

`input` lists the build's entry points, relative to the project root. That is what exercise 1.2 needs.

::: compare If you have read older guides
Older articles put the entry points in `build.rollupOptions.input`. Vite 8 renamed `build.rollupOptions` to `build.rolldownOptions` (the old name still works, and Vite 8.4 does not warn about it), and added the top-level `input` option as the simpler way to say the same thing. You will see all three in the wild, and PORTER uses the oldest one.
:::

### Paths in a config file are relative to different things

Three options in this chapter take paths, and each one resolves them from a different place.

| Option | Relative to | Default |
|---|---|---|
| `root` | the directory you run Vite **from** (the current working directory) | that same directory |
| `input` | the project root | `index.html` in the root |
| `build.outDir` | the project root | `dist` |

The first row catches people out. `root: 'site'` works when you run `vite` in the folder that holds the config file, and points somewhere else entirely when a script runs it from a parent folder, as monorepo tools and CI jobs often do. To make a path relative to the config file, build it from `import.meta.dirname`, which is the config file's own folder:

```ts
import { resolve } from 'node:path'
import { defineConfig } from 'vite'

export default defineConfig({
  root: resolve(import.meta.dirname, 'site'),
})
```

<Quiz id="q-1-3">

A config contains `root: 'site'` and `build: { outDir: 'dist' }`. You run `npx vite build` in the folder that holds the config file. Where does the build go?

- [ ] `dist/`, next to the config file
  - `outDir` is resolved from the project root, and the root is `site/`.
- [x] `site/dist/`
  - The root is `site/`, resolved from where you ran the command, and `outDir` is resolved from the root. To put the output next to the config, use `'../dist'` or an absolute path.
- [ ] Nowhere: the build fails because `dist` is outside the root
  - Vite will build into a folder outside the root. It warns that it will not empty that folder first, because emptying a folder it does not own could delete your files. `build.emptyOutDir: true` says that it may.

</Quiz>

## Read what Vite tells you

Vite prints warnings when it suspects something is wrong but can still produce output. A build that prints a warning still finishes with `✓ built`, and the exit code is still 0, so a script or CI job will happily carry on.

Read the lines between `transforming...` and `✓ built`. Exercise 1.3 has one to find, and PORTER's patch at the end of this chapter has another.

## Exercises

Open the repository in your editor and run:

```bash
npm run next
```

It names a file and runs its check. The checks are Vitest tests that run real Vite builds and dev servers against your work, and tell you in plain words what is still wrong. Each exercise's instructions are in comments at the top of the file you edit.

<Track ex="1.1" />
<Track ex="1.2" />
<Track ex="1.3" />

For the first one, `npm run yard 1.1` shows the board in your browser. Leave it open while you work: each time you save `departure.ts`, the board updates.

::: details Reference solutions (try first)
<<< @/../solutions/ch01/e01-departure-line/src/departure.ts

<<< @/../solutions/ch01/e02-second-platform/vite.config.ts

<<< @/../solutions/ch01/e03-yard-moves/vite.config.ts
:::

## Patch review: the front page

::: porter
I have modernised the website's front page while you were busy. It loads instantly in the dev server, and `vite build` completes successfully, as you can see: `✓ built in 80ms`. I recommend we deploy it at once.
:::

Edie deployed it. Ten minutes later she rang you from the booking hall at Finsbury Park: the website says "Loading the Northern Heights Line…" and nothing else, on every phone she has tried. On PORTER's screen, in the dev server, it looks perfect.

Here is PORTER's `index.html`. One line is wrong.

<Review id="r-1" flaw="7" nudge="Ask what the build does with each tag. Only some of them are followed into your source code.">

```html:line-numbers
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Northern Heights Line</title>
    <script src="/src/main.ts" defer></script>
  </head>
  <body>
    <main id="app">Loading the Northern Heights Line…</main>
  </body>
</html>
```

<div class="verdict">

**Line 7 is a classic script, not a module.** It has no `type="module"`.

In the dev server it works by accident. The browser requests `/src/main.ts`, Vite transforms any `.ts` request into JavaScript, and this file happens to have no `import` or `export`, so it runs fine as an old-style script.

The build only follows **module** scripts. It skips this tag, leaves it in `dist/index.html` exactly as written, and bundles nothing. The deployed page asks the server for `/src/main.ts`, which does not exist in `dist/`, gets a 404, and keeps its "Loading" text for ever. Vite said so, in the build output PORTER quoted only the last line of:

```text
<script src="/src/main.ts"> in "/index.html" can't be bundled without type="module" attribute
```

The fix is `<script type="module" src="/src/main.ts"></script>`. Module scripts are deferred by default, so `defer` can go.

</div>
</Review>

Now fix it in the repository:

```bash
npm run check 1.4
```

<Track ex="1.4" />

<Quiz id="q-1-4">

Your fix turns the signal green. Which question should you ask PORTER before trusting its next "it builds"?

- [ ] Which version of Vite did you use?
  - A fair question in general, but this bug would happen in any version of Vite.
- [ ] Did you test it in more than one browser?
  - Every browser behaves the same here: the file the page asks for does not exist.
- [x] Did you run the build and try the result, and were there any warnings?
  - The dev server and the build are different pipelines. "It works in dev" says nothing about the build, and "it built" says nothing about whether the result works. `vite preview` would have shown the problem in seconds, and the warning named it exactly.

</Quiz>

## Logbook

::: logbook
<!-- #region logbook -->
- **Was it built, and was the build tried?** Ask for both. The dev server and the build are different pipelines, and each can work while the other fails. `vite build && vite preview` takes seconds.
- **Read the whole build output.** Warnings do not fail a build. Look between `transforming...` and `✓ built`.
- **Every `<script>` in `index.html` that points at your source needs `type="module"`.** Anything else is copied into the build as it is.
- **Pages the build has not been told about are silently missing.** Extra HTML pages need to be listed in `input`.
- **Check which folder each path in a config is relative to.** `root` follows the working directory, `outDir` follows the root, and `import.meta.dirname` follows the config file.
- **Vite does not check types.** Something else must: the editor, `tsc --noEmit`, or `vp check`.
<!-- #endregion logbook -->
:::

Next: [Coupling](/part1/ch02-coupling), where the station's code starts importing other people's, and PORTER brings in a habit from 2016.
