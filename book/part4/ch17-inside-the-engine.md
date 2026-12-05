---
chapter: 17
---

# Inside the engine

::: mission
The railway's timetables are kept the way railways have always kept them: in spreadsheets, saved as CSV. Edie has been copying them into TypeScript by hand every time they change, and twice this year she has copied them wrong. Vite cannot read a CSV file. But almost everything Vite does, it does through **plugins**, and a plugin can teach it to.

**You will learn:** what a Vite plugin is, the three hooks that turn an import into code (`resolveId`, `load` and `transform`), how to write a module that does not exist on disk, and how to keep a hook to the files it is meant for.

**You will catch:** a transform that rewrites every file it is given, including the ones it was never meant to see.
:::

## A plugin is an object

Every config you have written in this book has had a `plugins` array. A plugin is an object with a `name` and some **hooks**: functions that Vite calls at particular moments. A factory function returns it, so that it can take options:

```ts
import type { Plugin } from 'vite'

export function csvTimetable(): Plugin {
  return {
    name: 'northern-heights:csv-timetable',
    // hooks go here
  }
}
```

```ts
// vite.config.ts
import { defineConfig } from 'vite'
import { csvTimetable } from './plugins/csv-timetable.ts'

export default defineConfig({
  plugins: [csvTimetable()],
})
```

The name appears in error messages and warnings, so make it say whose plugin it is. A prefix such as `northern-heights:` is the convention.

Vite's own features are plugins too. In a Vite 8 project, CSS, JSON, TypeScript, `import.meta.glob`, assets and `define` are each handled by a built-in plugin, and they all use the same hooks yours will.

::: compare If you have written Rollup plugins
Vite's plugin interface is Rollup's, extended. Vite 8 builds with Rolldown, which implements the same hooks, so a Rollup plugin that only uses `resolveId`, `load` and `transform` usually works unchanged in both the dev server and the build. The hooks Vite adds (`config`, `configureServer`, `transformIndexHtml`, `hotUpdate` and others) are covered in the next chapter.
:::

## From an import to a module

When Vite meets `import departures from './timetables/FPK.csv'`, three questions are asked, each one a hook. Vite asks every plugin in turn, and the first one to give an answer wins (except `transform`, where every plugin gets a turn):

1. **`resolveId(source, importer)`**: what does `'./timetables/FPK.csv'` refer to? The answer is an **id**, usually an absolute file path.
2. **`load(id)`**: what is in it? Usually the file's text, read from disk.
3. **`transform(code, id)`**: turn that text into JavaScript. Each plugin's `transform` receives the code the previous one returned.

Vite's built-in plugins already answer the first two for a file on disk. Nothing turns CSV into JavaScript, so Vite passes the file's text to the bundler as if it were JavaScript, and the bundler tries to parse a timetable:

```text
[PARSE_ERROR] Expected a semicolon or an implicit semicolon after a statement, but found none
   ╭─[ src/timetables/FPK.csv:2:3 ]
   │
 2 │ 07:15, Alexandra Palace ,2
```

A `transform` hook is the fix:

```ts
export function csvTimetable(): Plugin {
  return {
    name: 'northern-heights:csv-timetable',
    transform: {
      filter: { id: /\.csv$/ },
      handler(code, id) {
        const rows = parse(code)   // your code
        return { code: `export default ${JSON.stringify(rows)}`, map: null }
      },
    },
  }
}
```

- **`filter`** says which modules the hook is for. Vite and Rolldown check the filter before calling your function at all, so the handler only ever sees `.csv` files. Chapter 19 says more about why that matters for speed.
- **`handler`** returns the new code. Returning `null` or nothing means "I have nothing to do with this one".
- **`map`** is the source map for your change. `null` says there is none worth having: the output does not line up with the CSV line by line anyway.

The returned code is an ordinary ES module. Everything after this point, from import analysis in the dev server to tree-shaking in the build, treats it like any other module.

Plugins can also be written without the object form, `transform(code, id) { … }`. Then the function is called for **every** module, and it has to check `id` itself before doing anything. You will see that form in older plugins, and in this chapter's patch review.

::: tip Types
TypeScript does not know what a `.csv` import gives you. A declaration file tells it:

```ts
// src/csv.d.ts
declare module '*.csv' {
  const rows: Record<string, string>[]
  export default rows
}
```

The plugin makes the declaration true. Nothing checks that it is.
:::

## Exercise: Reading timetables

```bash
npm run next
```

<Track ex="17.1" />

Write the `transform` hook in `plugins/csv-timetable.ts`. The rules are in the comment at the top of the file: the header names the columns, blank lines are skipped, and values are trimmed. The check imports two different CSV files through the dev server, and builds the site.

## Modules that do not exist

Edie wants the timetable page to offer every station that has a timetable. She could keep a list, and update it by hand. Or a plugin can **make** the list, from the files in `src/timetables`, every time it is asked:

```ts
import { stations } from 'virtual:stations'
```

There is no file called `virtual:stations`. It is a **virtual module**, and a plugin answers both of the first two questions for it:

```ts
export function stationList(root: string): Plugin {
  const id = 'virtual:stations'
  const resolved = '\0' + id
  return {
    name: 'northern-heights:station-list',
    resolveId(source) {
      if (source === id) return resolved
    },
    load(loadId) {
      if (loadId !== resolved) return
      const stations = … // read the folder
      return `export const stations = ${JSON.stringify(stations)}`
    },
  }
}
```

- **The `virtual:` prefix** is a convention, so that a reader can tell at a glance that the import is not a package. Any name that no package uses would work.
- **The `\0`** at the start of the resolved id is the important part. It is the convention, from Rollup, for "this id is not a file": other plugins skip ids that start with it, and Vite will not look for it on disk. In the dev server, the browser asks for it as `/@id/__x00__virtual:stations`.
- **`load` returns code**, as a string. Nothing on disk is involved, so nothing on disk needs to change when the list does.

Virtual modules are how many tools give you things that are generated: route lists, icon sets, configuration, the list of pages in this book. The code runs in Node, in the dev server and in the build, so it can read files, call APIs or run a command, and the browser receives only what it returns.

<Quiz id="q-17-1">

A plugin's `resolveId` turns `'virtual:stations'` into `'virtual:stations'`, with no `\0`. What is the likely result?

- [ ] Nothing changes: the name is only a convention
  - `virtual:` is a convention. `\0` is how other plugins know not to treat the id as a path.
- [x] Other plugins may try to treat it as a file, and some will fail on it
  - Without `\0`, a plugin that reads files (or checks extensions, or adds query strings) may try to handle the id. Whether that breaks anything depends on which plugins are installed, which is exactly why the convention exists.
- [ ] The import fails: Vite only accepts ids that start with `\0`
  - Vite accepts any id a plugin returns. That is what makes the mistake easy to make.

</Quiz>

## Exercise: The station list

<Track ex="17.2" />

Write `resolveId` and `load` in `plugins/stations.ts`. The station codes come from the file names in `src/timetables`, in alphabetical order. The check imports `virtual:stations` through the dev server, asks Vite what id it resolves to, and builds the site.

::: details Reference solutions (try first)
<<< @/../solutions/ch17/e01-reading-timetables/plugins/csv-timetable.ts

<<< @/../solutions/ch17/e02-station-list/plugins/stations.ts
:::

## Patch review: station names

::: porter
The timetables are written with station codes (APL, SGR), but passengers read names. I have added a small plugin that replaces each code with the station's name. It is a single `transform` hook, eight lines long, and the timetable page now says "Alexandra Palace" everywhere it used to say "APL".
:::

The timetable page looked right. The live departures link at the top of it did not work: it pointed to `https://feed.northern-heights.example/departures/Finsbury Park`, and the feed answered 404 to every passenger who clicked it, all weekend.

Here is PORTER's plugin. One line is wrong.

<Review id="r-17" flaw="16" nudge="Which modules does this hook run on? Which of them contain the text FPK?">

```ts:line-numbers
import type { Plugin } from 'vite'

const NAMES: Record<string, string> = {
  FPK: 'Finsbury Park',
  SGR: 'Stroud Green',
  CRE: 'Crouch End',
  HGT: 'Highgate',
  MSH: 'Muswell Hill',
  APL: 'Alexandra Palace',
}

/** Timetables are written with station codes. Passengers read names. */
export function stationNames(): Plugin {
  return {
    name: 'northern-heights:station-names',
    transform(code) {
      for (const [short, name] of Object.entries(NAMES)) {
        code = code.replaceAll(short, name)
      }
      return code
    },
  }
}
```

<div class="verdict">

**Line 16: a `transform` with no filter, and no check of the id, runs on every module.** Not only the timetables. Every TypeScript file in `src/`, every CSS file, every dependency in `node_modules`, and Vite's own helper modules. Each one has its codes replaced, wherever they appear and whatever they mean.

In `feed.ts`, `const HOME = 'FPK'` became `const HOME = 'Finsbury Park'`, and the feed URL was built from it. Any file that mentions a code is changed: an API parameter, a CSS class, a lookup key, a test fixture. It also changes import paths. Had the timetable been saved as `FPK.csv`, the import of `./timetables/FPK.csv` would have become `./timetables/Finsbury Park.csv`, and the build would have failed, which would at least have been noticed.

Say which modules the hook is for:

```ts
transform: {
  filter: { id: /\.csv$/ },
  handler(code) {
    for (const [short, name] of Object.entries(NAMES)) {
      code = code.replaceAll(short, name)
    }
    return code
  },
},
```

PORTER's idea was half right. A plugin is a good place to turn codes into names, because the timetables stay as the spreadsheet exports them. But a plugin hook is called for the whole project, not for the files you were thinking of when you wrote it. Every `transform` should say, first, which modules it is for.

</div>
</Review>

```bash
npm run check 17.3
```

<Track ex="17.3" />

::: details Reference solution (try first)
<<< @/../solutions/ch17/e03-porter-station-names/plugins/station-names.ts
:::

## Logbook

::: logbook
<!-- #region logbook -->
- **A plugin is an object with a `name` and hooks.** Name it after its owner: `northern-heights:csv-timetable`.
- **`resolveId` finds a module, `load` reads it, `transform` changes it.** Every plugin's `transform` gets a turn, in order.
- **Every `transform` should say which modules it is for**, with a `filter`, or at least a check of `id`. Without one, it runs on everything, `node_modules` included.
- **A virtual module's resolved id starts with `\0`**, so that other plugins leave it alone.
- **A `.d.ts` file describes what a plugin's import gives you.** Nothing checks it against the plugin.
- **Plugin code runs in Node, in the dev server and the build.** The browser only receives what it returns.
<!-- #endregion logbook -->
:::

Next: [Working in the yard](/part4/ch18-working-in-the-yard), where plugins change the dev server itself, and PORTER's stand-in for the feed answers its own requests and nobody else's.
