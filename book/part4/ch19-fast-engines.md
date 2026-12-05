---
chapter: 19
---

# Fast engines

::: mission
The railway now has five plugins of its own, and the build has slowed down. Nothing is broken, and nobody can say which plugin is to blame. This chapter is about plugins that do their work quickly, in the right order, and only where it is needed: hook filters, `enforce`, and caching. It is also about why Vite 8 makes filters matter more than they used to.

**You will learn:** how hook filters let the bundler skip your plugin, the order plugins run in and how `enforce` changes it, how Vite caches transforms in the dev server, and how to keep a plugin's own work cached.

**You will catch:** a hook that reads every module in the project to change two of them.
:::

## The cost of asking

Vite 8 builds with Rolldown, which is written in Rust. Your plugins are written in JavaScript. Every time Rolldown calls a JavaScript hook, it has to cross from one to the other: pass the module's code across, wait for the answer, and bring the result back. Each crossing is cheap. A project with a few thousand modules, and a few plugins that each want to see every module, makes thousands of crossings per build.

A **filter** lets Rolldown decide in Rust whether to call your hook at all:

```ts
transform: {
  filter: { id: /\.csv$/ },
  handler(code, id) { … },
},
```

The function form, `transform(code, id) { if (!id.endsWith('.csv')) return … }`, does the same job in JavaScript. The answer is the same. The difference is that Rolldown must call your function to find out.

How much does it matter? On the machine this book was checked on, a build of 1,000 small modules took a median of **45 ms** with no plugins. Adding a plugin that parsed every JavaScript module, to look for one identifier, took it to **107 ms**. The same plugin with a `code` filter, so that it was only called for modules that contain the identifier, took it back to **45 ms**. Real projects have more modules, and slower plugins.

### What a filter can say

```ts
filter: {
  id: /\.csv$/,                 // the module id (a RegExp, a string, or a list)
  code: '__EDITION__',          // the module's code contains this text
}
```

- **`id`** is matched against the module's id. For `resolveId`, it is matched against what was imported, before it is resolved: `'virtual:stations'`, not a path.
- **`id` can also be `{ include, exclude }`**, each a pattern or a list of patterns, when "these, but not those" is clearer.
- **`code`** is matched against the code, for `transform`. A module that does not mention what you are looking for is skipped.
- Several conditions together must **all** match.

For exact matches, `@rolldown/pluginutils` has `exactRegex('virtual:stations')` and `prefixRegex('virtual:')`, which escape the text for you.

::: tip The filter is the plugin's documentation
`filter: { id: /\.csv$/ }` at the top of a hook tells the next reader what the hook is for before they read a line of it. That is worth having even when the speed is not.
:::

## Exercise: Filters

```bash
npm run next
```

<Track ex="19.1" />

Rewrite the three hooks in Chapter 17's two plugins in the object form, with filters, and take out the checks they replace. The check builds the site and counts the modules each of your handlers is actually called for.

## The order of working

Plugins run in a fixed order, and it is not only the order of your `plugins` array:

1. Aliases.
2. Your plugins with **`enforce: 'pre'`**.
3. **Vite's core plugins**: TypeScript and JSX, CSS, JSON, assets, `import.meta.glob`, and the rest.
4. Your plugins with no `enforce`.
5. Vite's build plugins.
6. Your plugins with **`enforce: 'post'`**.
7. Vite's last build plugins.

Within each group, your plugins run in the order you listed them.

The middle of that list matters most. A plugin with no `enforce` runs **after** Vite's core plugins, so by the time its `transform` sees `main.ts`, the TypeScript has been removed and it is looking at JavaScript. A plugin that wants to see the source as you wrote it, or that turns something that is not JavaScript into JavaScript before a core plugin chokes on it, needs `enforce: 'pre'`.

The timetable office keeps notes in its JSON files, with `//` comments. JSON does not allow comments. A plugin that strips them, with no `enforce`, runs after Vite's JSON plugin, which has already tried to read the file and failed:

```text
[builtin:vite-json] plugin `builtin:vite-json` threw an error
Caused by:
    key must be a string at line 2 column 3
```

With `enforce: 'pre'`, the comments are gone before the JSON plugin sees the file.

`enforce: 'post'` is for plugins that want to see the final code of each module, after everything else has had its turn. Use both sparingly: most plugins need neither.

<Quiz id="q-19-1">

A plugin with no `enforce` has a `transform` hook for `.ts` files that looks for the text `as Station`, a type assertion in the railway's code. It never finds it, though `main.ts` contains it. Why?

- [ ] The filter only matches JavaScript
  - The filter matches the id, and `main.ts` matches `.ts`. The hook is called.
- [x] By the time a normal plugin sees `main.ts`, Vite has already removed the types
  - TypeScript is handled by a core plugin, which runs before plugins with no `enforce`. The hook sees JavaScript. To see `as Station`, the plugin needs `enforce: 'pre'`.
- [ ] Rolldown does not call transform hooks for TypeScript
  - It does. What it passes is the code as it stands after the plugins before yours.

</Quiz>

## Exercise: Order of working

<Track ex="19.2" />

One line fixes the build. The check builds the site and imports `summer.json` through the dev server.

::: details Reference solutions (try first)
<<< @/../solutions/ch19/e01-filters/plugins/stations.ts

<<< @/../solutions/ch19/e02-order-of-working/plugins/json-comments.ts
:::

## Caching

In the dev server, Vite caches the result of transforming each module. Ask for `src/footer.ts` twice and every plugin's `transform` runs once. The cached result is thrown away when the file changes, or when a plugin invalidates the module, and the next request transforms it again.

The build has no such cache between runs: each `vite build` starts from nothing.

What Vite cannot cache is work your plugin does **outside** its hooks' results. A plugin that reads a folder, fetches a file, or builds a lookup table every time a hook is called does that work again and again. Do it once, and keep it:

```ts
export function stationList(root: string): Plugin {
  let cached: string | undefined
  return {
    name: 'northern-heights:station-list',
    load: {
      filter: { id: /^\0virtual:stations$/ },
      handler() {
        return (cached ??= generate(root))
      },
    },
    hotUpdate({ file }) {
      if (file.includes('/src/timetables/')) cached = undefined   // and invalidate the module
    },
  }
}
```

A cache needs a rule for when it is out of date. Without one, it is a bug that waits for someone to add a timetable.

## Patch review: the edition stamp

::: porter
The page footer should say which timetable edition it shows. I have written a plugin that replaces the identifier `__EDITION__` with the edition. It parses each module properly, rather than searching the text, so the word in a string or a comment is left alone. It skips everything that is not JavaScript or TypeScript, so it adds very little to the build.
:::

Nothing went wrong on the railway. The build went from four seconds to nine, a little at a time over a month, and this was one of the reasons. Wilf found it by removing plugins one at a time.

Here is PORTER's hook. One line is the problem.

<Review id="r-19" flaw="4" nudge="How many modules does this project have? For how many of them is this function called?">

```ts:line-numbers
export function editionStamp(edition: string): Plugin {
  return {
    name: 'northern-heights:edition-stamp',
    transform(code, id) {
      if (!/\.[cm]?[jt]sx?$/.test(id)) return
      const found = editionIdentifiers(this.parse(code))
      if (found.length === 0) return
      let out = code
      for (const node of found.sort((a, b) => b.start - a.start)) {
        out = out.slice(0, node.start) + JSON.stringify(edition) + out.slice(node.end)
      }
      return { code: out, map: null }
    },
  }
}
```

<div class="verdict">

**Line 4: a `transform` with no filter is called for every module in the build.** In this exercise, that is 309 modules: the railway's own files, and every module of `date-fns`. For each one, Rolldown hands the code to JavaScript, and line 6 parses it into a syntax tree, which is the slowest thing the plugin does. Two of those 309 modules mention `__EDITION__`.

PORTER was right that parsing is better than searching the text: it does not replace the word in a comment. And right that line 5 skips CSS and JSON. But a module with no `__EDITION__` in it at all cannot contain the identifier, and finding that out needs no parser:

```ts
transform: {
  filter: { id: /\.[cm]?[jt]sx?$/, code: '__EDITION__' },
  handler(code) {
    const found = editionIdentifiers(this.parse(code))
    // …
  },
},
```

Now Rolldown checks the text in Rust, calls the handler for two modules, and the parser runs twice.

`define: { __EDITION__: JSON.stringify(edition) }` in the config would also have done this job, without a plugin at all. Before writing a plugin, check whether a setting already does what you need.

</div>
</Review>

```bash
npm run check 19.3
```

<Track ex="19.3" />

The check counts the modules your handler is called for. It should be two.

::: details Reference solution (try first)
<<< @/../solutions/ch19/e03-porter-every-module/plugins/edition-stamp.ts
:::

## Logbook

::: logbook
<!-- #region logbook -->
- **Give every hook a filter.** Rolldown checks it without calling JavaScript, and it tells the reader what the hook is for.
- **A `code` filter skips modules that do not mention what you are looking for.** Parsing a module to find out costs far more.
- **For `resolveId`, the filter matches what was imported.** For `load` and `transform`, the resolved id.
- **Plugins with no `enforce` run after Vite's core plugins**, so they see JavaScript, not TypeScript or raw JSON.
- **`enforce: 'pre'` is for plugins that turn something into JavaScript**, or need the source as written.
- **The dev server caches each module's transform until it changes.** Work outside the hooks needs its own cache, and a rule for when that cache is out of date.
- **Check for a setting before writing a plugin.** `define` replaces an identifier with no plugin at all.
<!-- #endregion logbook -->
:::

Next: [Audit 2: the timetable plugin](/part4/ch20-audit-timetable-plugin), where you review a whole plugin, by method, with flaws from all four parts.
