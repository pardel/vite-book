---
chapter: 3
---

# Luggage

::: mission
The website needs to look like the Northern Heights Line: the amber departure board, the trust's crest, the route map. The printers also need a link to the timetable PDF that will never change, because it is going on two thousand posters.

**You will learn:** how Vite handles CSS, what CSS modules are for, what happens when you import an image, when a file belongs in `public/` instead, and how to build a site that does not live at the root of its domain.

**You will catch:** a picture that is on every page in the dev server and on none of them in production.
:::

## A stylesheet is an import

You met this line in Chapter 1 without much comment:

```ts
import './style.css'
```

Browsers cannot import CSS from JavaScript like this, so Vite handles it in both pipelines.

- **In the dev server**, the browser asks for `/src/style.css` as a module, and receives a few lines of JavaScript that put the stylesheet into a `<style>` element. When you save the file, the dev server sends the new CSS and the page restyles without reloading.
- **In the build**, every imported stylesheet is collected into a `.css` file in `dist/assets/`, with a hash in its name, and a `<link rel="stylesheet">` for it goes into `index.html`.

Inside a stylesheet, `@import` and `url()` are followed in the same way. If you install a preprocessor (`npm install -D sass-embedded`, say), `.scss` files work with no further configuration, and if the project has a PostCSS config, Vite reads it.

## Every class is global

The website has a departure board and a notices panel, written by two different volunteers, each with its own stylesheet. Both of them wrote a `.row` class.

```css
/* board.css */
.row { color: #ffb000; display: flex; }

/* notices.css */
.row { color: #333; border-bottom: 1px dashed #c9b98a; }
```

An ordinary stylesheet has no idea which file imported it. Every class it defines applies to the whole page. Both `.row` rules match both components, and where they disagree, the one later in the build wins: the departure board turns grey.

You could rename one of the classes. That works until the next volunteer writes `.row` again.

## CSS modules

Name a stylesheet with `.module.css` at the end and Vite treats it as a **CSS module**. Every class in it is renamed to something unique, and importing the file gives you an object that maps your names to the new ones.

This is what the dev server sends for `board.module.css`, shortened:

```js
const __vite__css = "._board_erxbm_2 { … }\n._row_erxbm_8 { … }\n._time_erxbm_15 { … }"
__vite__updateStyle(__vite__id, __vite__css)
export const board = "_board_erxbm_2";
export const row = "_row_erxbm_8";
export const time = "_time_erxbm_15";
export default { board, row, time };
```

So instead of writing the class name, you ask the stylesheet for it:

```ts
import styles from './board.module.css'

el.innerHTML = `<li class="${styles.row}">…</li>`
```

The new name is made from your class name, a short hash of the stylesheet and a line number, so `notices.module.css` gets a different `row`. The two stylesheets cannot collide, however the classes are named.

::: compare If you have used webpack or Create React App
CSS modules work the same way there: webpack's `css-loader` has a `modules` option, and Create React App turned it on for `.module.css`. The convention carried over, so the files move between tools unchanged.
:::

<Quiz id="q-3-1">

A component imports `styles from './board.module.css'` and writes `class="${styles.platform}"`. There is no `.platform` class in the stylesheet. What happens?

- [ ] The build fails with an unknown class name
  - Vite does not check which properties of the object you read. It builds without a warning.
- [x] `styles.platform` is `undefined`, so the element gets `class="undefined"`
  - The import is an ordinary object, and a missing property is `undefined`. A typo in a class name fails silently, so look at the rendered HTML when a style does not apply.
- [ ] The element gets the global class `platform`, if one exists
  - Nothing falls back to global names. The object only has the classes the module defines.

</Quiz>

## Exercise: Platform colours

```bash
npm run next
```

<Track ex="3.1" />

Open it in the dev server first (`npm run yard 3.1`) and see the grey departure board. Then fix it with CSS modules: two renamed files and two edited components.

## Pictures are imports too

The masthead needs the trust's crest. In Vite, an image used by your code is **imported**, like a module:

```ts
import crest from './assets/crest.svg'

masthead.innerHTML = `<img src="${crest}" alt="The crest of the Northern Heights Line Trust">`
```

`crest` is a string: the URL the image will have. What that URL is depends on the pipeline.

| Pipeline | `crest` is | Why |
|---|---|---|
| Dev server | `/src/assets/crest.svg` | The dev server serves your source folder, so it points at the file where it is. |
| Build | `/assets/crest-B4JEUJBd.svg` | The build copies the file to `dist/assets/`, with a hash of its contents in the name. |

The hash is the point. A server can tell browsers to cache `crest-B4JEUJBd.svg` forever, because if the crest ever changes, its name will change too, and every page that uses it will be built with the new name.

### Small files are inlined

Some files are too small to be worth a request of their own. When an imported file is under 4 KB, the build puts its contents straight into the URL, as a `data:` URL, and writes no file at all:

```js
var lamp = `data:image/svg+xml,%3csvg%20xmlns='http://www.w3.org/2000/svg'…`
```

The limit is `build.assetsInlineLimit`, in bytes. It applies to `url()` in stylesheets too, so a small icon used as a CSS background travels inside the `.css` file.

### Other ways to import a file

A query on the end of the path changes what the import gives you.

| Import | You get |
|---|---|
| `import url from './x.svg'` | A URL, inlined if the file is small. |
| `import url from './x.svg?url'` | The same, for a file type Vite would not otherwise treat as an asset. |
| `import url from './x.svg?no-inline'` | A URL to a file of its own, however small. |
| `import data from './x.svg?inline'` | A `data:` URL, however large. |
| `import text from './x.svg?raw'` | The file's contents as a string. |
| `new URL('./x.svg', import.meta.url).href` | A URL, without an `import` statement. The path must be a string literal. |

<Quiz id="q-3-2">

The office has a one-page timetable PDF of 1,100 bytes, and the site links to it with `import timetable from './assets/timetable.pdf'` and `link.href = timetable`. What is the link's `href` on the built site?

- [ ] `/assets/timetable-[hash].pdf`
  - That is what happens to a larger PDF. This one is under the inline limit.
- [x] `data:application/pdf;base64,JVBERi0xLjQK…`, the whole PDF
  - The file is under 4 KB, so it was inlined, and there is no PDF in `dist/` at all. Nobody can bookmark that link or print it on a poster, and browsers restrict opening `data:` URLs from links. Inlining suits pictures and fonts a page uses, not files people download: add `?no-inline` to the import, or, for a file that must keep its name, read on.
- [ ] `/src/assets/timetable.pdf`
  - That is the URL in the dev server. A build has no `src/` folder.

</Quiz>

## Exercise: The crest

<Track ex="3.2" />

Import the crest in TypeScript, and the green lamp with `url()` in the stylesheet. The check looks at the build: one file for the crest, and no file for the lamp, because it should travel inside the stylesheet.

## The public folder

Sometimes a file must keep its name. The posters going up at every station carry a QR code for `timetable.pdf`. A hashed name would change every time the office corrected a time, and break two thousand posters.

Files in a folder called `public/`, next to `index.html`, are treated differently:

- They are copied to the top of `dist/` exactly as they are: same name, same contents, no hash.
- The dev server serves them at the root: `public/timetable.pdf` is `/timetable.pdf`.
- They are not part of the module graph. Refer to them by URL, and do not import them.

`robots.txt`, a favicon, and files that people outside the site link to all belong there. Anything only your own code uses is better imported, because then it gets a hash, the right URL, and an error if it is missing.

## Living under a path

The trust already has a website, and the line's pages will live under `https://www.northern-heights.example/northern-heights/`. A plain build writes every URL from the root, `/assets/index-C5rpYApR.js`, which on that server is somebody else's file.

The **base** option tells Vite where the site will be served:

```ts
export default defineConfig({
  base: '/northern-heights/',
})
```

Vite then writes the base into every URL it knows about. It knows about more than you might expect, but not everything. This is the same build with `base: '/northern-heights/'`:

```html
<script type="module" crossorigin src="/northern-heights/assets/index-DllVo8Hv.js"></script>
<a href="/timetable.pdf">pdf</a><img src="/northern-heights/lamp.svg">
```

| URL | Rewritten? |
|---|---|
| Scripts, stylesheets, and imported assets | Yes |
| `url()` in CSS | Yes |
| `src` of an `<img>` in `index.html` | Yes |
| `href` of an `<a>` in `index.html` | No |
| A URL written in a string in your JavaScript | No |

For anything in the last two rows, take the base from Vite. `import.meta.env.BASE_URL` is the base, always with a slash on the end, and the build replaces it with the value:

```ts
link.href = `${import.meta.env.BASE_URL}timetable.pdf`
// in the build: link.href = `/northern-heights/timetable.pdf`
```

The dev server uses the base too: with `base: '/northern-heights/'`, the site is at `http://localhost:5173/northern-heights/`.

<Quiz id="q-3-3">

Why use `import.meta.env.BASE_URL` instead of writing `'/northern-heights/timetable.pdf'` in the code? They give the same URL.

- [ ] `BASE_URL` is checked at build time, so a typo is an error
  - It is replaced with a string, and nothing checks the rest of the path.
- [x] The base is set in one place, and every URL follows it if it changes
  - If the trust moves the pages to their own domain, the config changes from `'/northern-heights/'` to `'/'`, and every URL built from `BASE_URL` follows. A hard-coded path stays where it was, and nothing warns you.
- [ ] Hard-coded paths are not allowed in a Vite project
  - They are allowed. They are just not updated for you.

</Quiz>

## Exercise: The poster link

<Track ex="3.3" />

Two problems: the site must live under `/northern-heights/`, and the PDF must be at `/northern-heights/timetable.pdf` for good. Build it before you start, and look at what is in `dist/`.

::: details Reference solutions (try first)
<<< @/../solutions/ch03/e01-platform-colours/src/board.ts

<<< @/../solutions/ch03/e02-crest/src/style.css

<<< @/../solutions/ch03/e03-poster-link/vite.config.ts

<<< @/../solutions/ch03/e03-poster-link/src/main.ts
:::

## Patch review: the route map

::: porter
I have added a journey planner with the route map at the top. I referenced the map by its absolute path, so that it resolves correctly however deeply a page is nested. The map displays perfectly in the dev server, and the production build completes with no warnings.
:::

Anwen opened the live site on her phone at Stroud Green. The page had the station lists, and a small broken-image icon where the map should be.

Here is PORTER's `src/main.ts`. One line is wrong.

<Review id="r-3" flaw="6" nudge="Which URL would not exist once the site is built?">

```ts:line-numbers
import './journey.css'
import { stations } from './stations'

// The route map is referenced by absolute path so that it resolves
// correctly from every page on the site, however deeply nested.
const map = `<img class="map" src="/src/assets/route-map.svg" alt="Route map of the Northern Heights Line">`

const options = stations.map((s) => `<option value="${s.code}">${s.name}</option>`).join('')

document.querySelector('#journey')!.innerHTML = `
  <h1>Plan your journey</h1>
  ${map}
  <label>From <select name="from">${options}</select></label>
  <label>To <select name="to">${options}</select></label>
`
```

<div class="verdict">

**Line 6 points at a file in the source folder.**

The dev server serves the project's source, so `/src/assets/route-map.svg` exists there, and the map appeared. A build has no `src/` folder. `dist/` has `index.html` and `assets/`, and the map is not in either, because nothing imported it: Vite never looks inside the strings in your code. The build had nothing to warn about.

The reason in the comment is half right. An absolute path does resolve the same from every page. But the path has to exist on the server, and only Vite knows what the map's URL will be. Ask for it with an import:

```ts
import routeMap from './assets/route-map.svg'

const map = `<img class="map" src="${routeMap}" alt="Route map of the Northern Heights Line">`
```

The import also takes care of the base path, and if the file is ever moved or renamed, the build fails with an error instead of shipping a broken image.

</div>
</Review>

```bash
npm run check 3.4
```

<Track ex="3.4" />

<Quiz id="q-3-4">

What would have shown PORTER the broken map before Anwen saw it?

- [ ] Running the dev server with `--force`
  - The dev server serves `src/`, so the map works there, forced or not.
- [x] `vite build` then `vite preview`, with the Network tab open
  - `vite preview` serves `dist/`, so the request for `/src/assets/route-map.svg` fails with a 404, in red. Chapter 1's rule again: try the build, not just the dev server.
- [ ] Checking the build output for warnings
  - There were none. Vite cannot warn about a URL it never saw.

</Quiz>

## Logbook

::: logbook
<!-- #region logbook -->
- **A URL in a string is invisible to Vite.** It is not checked, not copied into the build, not given a hash and not given the base. Look for `/src/` and hard-coded paths in strings.
- **Images, fonts and other files your code uses should be imported** (or referenced with `url()` in CSS, or `new URL(…, import.meta.url)`), so that the build knows about them.
- **`public/` is for files that must keep their name.** If something in `public/` is only used by your own code, ask why it is not imported.
- **Generic class names in global stylesheets will collide eventually.** `.module.css` gives each file its own names; a misspelt one is `undefined`, not an error.
- **Small imported files become `data:` URLs.** Fine for pictures and icons; wrong for files people download.
- **A site under a path needs `base`**, and every URL built in code should start from `import.meta.env.BASE_URL`.
<!-- #endregion logbook -->
:::

Next: [Changing carriages](/part1/ch04-changing-carriages), where the dev server updates a running page without reloading it, and PORTER's station clock gains a second hand every time anyone saves.
