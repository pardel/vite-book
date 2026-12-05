---
chapter: 29
---

# Frameworks on the line

::: mission
The railway's pages have been written in plain TypeScript, with template strings, because that kept Vite in plain sight. The railway's next hires will know Vue or React, and the station screens that a supplier is building are in React already. This chapter puts both frameworks on the line, and looks at what the bigger frameworks built on Vite add on top.

**You will learn:** what a framework plugin does for Vite, how Vue's single-file components and React's components are built and hot-updated, what meta-frameworks such as Nuxt, SvelteKit and React Router add, and why a framework must only be in a page once.

**You will catch:** a shared widget that brings its own copy of React, so that the station screen fails on the first hook.
:::

## What a framework plugin does

Vite itself knows nothing about Vue, React or Svelte. Each framework has a plugin, and each plugin uses the hooks from Part 4:

| Plugin | Teaches Vite | In the dev server |
|---|---|---|
| `@vitejs/plugin-vue` | `.vue` files: compiles the template to a render function, the `<script setup>` to JavaScript, and the `<style>` to CSS | Updates a component in place, keeping its state, when its file is saved |
| `@vitejs/plugin-react` | The automatic JSX runtime, and options for the React Compiler | **Fast Refresh**: re-renders a saved component, keeping its state |
| `@sveltejs/vite-plugin-svelte` | `.svelte` files, compiled to plain JavaScript | Hot updates for components |

Install the framework and its plugin, and add the plugin to `vite.config.ts`:

```ts
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
})
```

Without it, Vite treats a `.vue` file as JavaScript, fails to parse it, and says what is missing:

```text
Failed to parse source for import analysis because the content contains invalid JS syntax.
Install @vitejs/plugin-vue to handle .vue files.
```

React is a special case, and a revealing one. Vite 8's Oxc already compiles JSX, with React's automatic runtime, so a React app **builds** without `@vitejs/plugin-react`. What it does not get is Fast Refresh: in the dev server, every save reloads the page and loses its state, as Chapter 4's countdown did. The plugin is for the development experience as much as for the build.

::: compare If you have used Create React App or Vue CLI
Both were webpack configurations with a framework's settings built in. Both are retired, and both recommend Vite: `npm create vite@latest` has templates for Vue, React, Svelte, Solid, Preact, Lit and Qwik. What those tools hid in a configuration you could not see is, in Vite, one plugin in a configuration you can.
:::

## Vue

A Vue **single-file component** keeps a component's script, template and styles in one `.vue` file:

```vue
<script setup lang="ts">
import { computed } from 'vue'
import type { Departure } from './departures'

const props = withDefaults(defineProps<{ departures: Departure[]; limit?: number }>(), { limit: 4 })
const shown = computed(() => [...props.departures].sort(byTime).slice(0, props.limit))
</script>

<template>
  <table class="board">
    <tr v-for="train in shown" :key="train.time">…</tr>
  </table>
</template>

<style scoped>
.board { … }
</style>
```

- **`<script setup>`** is the component's code. `defineProps` declares its inputs, with TypeScript types.
- **`<template>`** is compiled, at build time, to a render function. `v-if`, `v-for` and `{{ }}` are template syntax, not JavaScript.
- **`<style scoped>`** applies only to this component: the plugin adds a `data-v-…` attribute to its elements and its selectors.

The plugin turns one `.vue` file into several modules (the script, a render function, the CSS), which is why a single component appears more than once in the module graph.

## Exercise: A Vue board

```bash
npm run next
```

<Track ex="29.1" />

Add the plugin, and write `DepartureBoard.vue` to the specification in its comment. The check renders it on the server with Vue's `renderToString`, as Nuxt or VitePress would, with several sets of props, and builds the site.

## React

The same board in React is a function that returns JSX:

```tsx
export function DepartureBoard({ departures, limit = 4 }: Props) {
  if (departures.length === 0) return <p className="board-empty">No more trains today</p>
  const shown = [...departures].sort(byTime).slice(0, limit)
  return <table className="board">…</table>
}
```

With `@vitejs/plugin-react`, the dev server adds Fast Refresh code to every component module: it registers each component, and when the file is saved, React swaps the new function in and re-renders it with the state it had. That only works for modules that export components and nothing else. Change a constant that a component file also exports, save, and the dev server cannot swap the module in place: it reloads the page, and the browser's console says `Could not Fast Refresh ("LIMIT" export is incompatible)`.

## Exercise: A React board

<Track ex="29.2" />

Add the plugin, and write `DepartureBoard.tsx`. The check renders it with React's `renderToString`, asks the dev server for the module to look for Fast Refresh, and builds the site.

::: details Reference solutions (try first)
<<< @/../solutions/ch29/e01-vue-board/src/DepartureBoard.vue

<<< @/../solutions/ch29/e02-react-board/src/DepartureBoard.tsx
:::

## Meta-frameworks

A framework draws components. A **meta-framework** builds whole sites from them, and most of the current ones are built on Vite:

| | Framework | Built on Vite |
|---|---|---|
| Nuxt | Vue | Yes |
| SvelteKit | Svelte | Yes |
| React Router (framework mode), TanStack Start | React | Yes |
| Astro | Any, or none | Yes |
| SolidStart, Analog, Qwik City | Solid, Angular, Qwik | Yes |
| Next.js | React | No: its own bundler |

They add much the same things, and you have met the parts:

- **Routing from files**: `pages/stations/[code].vue` is the page for `/stations/FPK`. A virtual module (Chapter 17) lists the routes, made from the folder.
- **Server rendering and hydration** (Chapter 26), set up for you, with **data loading** on the server before the page is drawn.
- **Server code beside page code**: functions marked as server-only, which never reach the browser (Chapter 27's problem, solved by convention and a plugin).
- **Deployment adapters**: the same app built for Node, for static hosting, or for an edge platform, each a different set of environments (Chapter 27).

When a meta-framework does something surprising, it is almost always a Vite plugin doing it, and the tools from Part 4 still work: `vite --debug`, the plugin order, and reading what the dev server sends for a URL.

<Quiz id="q-29-1">

A Vue app works in the dev server. After an upgrade, the build fails with `Failed to parse source for import analysis… Install @vitejs/plugin-vue to handle .vue files`. The plugin is installed and in `plugins`. What is the likely cause?

- [ ] Vue does not support Vite 8
  - `@vitejs/plugin-vue` 6 supports Vite 8, and the dev server works, which it could not if it did not.
- [x] The plugin is only applied in one of the two: check `apply`, or a condition around the plugins array
  - The dev server and the build use the same plugins unless something says otherwise. A plugin wrapped in `command === 'serve' ? [vue()] : []`, or given `apply: 'serve'`, is only in one of them.
- [ ] `.vue` files must be imported with the extension in the build
  - They must be imported with it everywhere: Vite does not try `.vue` when resolving an import without an extension.

</Quiz>

## Patch review: next trains

::: porter
The supplier wanted a widget for the next trains that every site on the railway can use, so I have made `@northern-heights/next-trains` a package of its own, built with Vite's library mode. It is self-contained: it bundles everything it needs, including React, so it works the same whatever version of React a site has. It renders correctly in its own demo page.
:::

The station screen at Finsbury Park showed a white page from the morning the widget was installed. The browser's console said:

```text
Invalid hook call. Hooks can only be called inside of the body of a function component.
This could happen for one of the following reasons:
…
3. You might have more than one copy of React in the same app
TypeError: Cannot read properties of null (reading 'useState')
```

Here is the widget's `vite.config.ts`. One part is missing, and PORTER's description says which.

<Review id="r-29" flaw="7-13" nudge="What does library mode do with an import of 'react', if nothing says otherwise?">

```ts:line-numbers
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Builds the widget as a library: one ES module, dist/index.js, that any
// of the railway's React sites can import.
export default defineConfig({
  plugins: [react()],
  build: {
    lib: {
      entry: 'src/index.tsx',
      formats: ['es'],
      fileName: 'index',
    },
  },
})
```

<div class="verdict">

**Lines 7 to 13 bundle React into the widget.** Library mode bundles every import unless it is told that one is **external**. So `dist/index.js` is 43 kB, and most of it is a copy of React. The site that uses the widget has React too. Two copies of React means two sets of internal state: the site's React renders the widget's component, and the widget's `useState` asks its own React which component is rendering. Its React has never rendered anything, and answers `null`.

Hooks are the loudest way this fails. Every framework with internal state has a version: two copies of Vue each with their own `provide`/`inject`, two copies of a router that disagree about the current page, `instanceof` checks that fail because a class was defined twice.

"Self-contained" is right for an application. A library should be the opposite where frameworks are concerned: it uses the site's copy, and says which versions it works with.

```ts
build: {
  lib: { … },
  rolldownOptions: {
    external: [/^react($|\/)/],
  },
},
```

```json
"peerDependencies": {
  "react": "^19.0.0"
}
```

`external` keeps `import { useState } from "react"` in the output, for the site's bundler to resolve to the site's React (the pattern also catches `react/jsx-runtime`). `peerDependencies` tells package managers that the site provides React. Under `dependencies`, a package manager may install a second copy just for the widget, and the problem comes back through `node_modules` instead.

The widget drops from 43 kB to under 1 kB. Chapter 25's `vp pack` makes dependencies and peer dependencies external by default; Vite's library mode does not.

When two copies come from `node_modules` instead (two installed versions, or a linked package with its own `node_modules`), `npm ls react` shows them, and `resolve.dedupe: ['react', 'react-dom']` in the site's config makes Vite resolve every import of them to the site's copy.

</div>
</Review>

```bash
npm run check 29.3
```

<Track ex="29.3" />

The check builds the widget with its own config, reads its `package.json`, and renders the station screen on the server with the site's React.

::: details Reference solution (try first)
<<< @/../solutions/ch29/e03-porter-next-trains/packages/next-trains/vite.config.ts

<<< @/../solutions/ch29/e03-porter-next-trains/packages/next-trains/package.json
:::

## Logbook

::: logbook
<!-- #region logbook -->
- **A framework is a Vite plugin away.** The plugin compiles its files and gives the dev server state-keeping hot updates.
- **React builds without its plugin, and loses Fast Refresh.** The plugin is for development as much as for the build.
- **Meta-frameworks are routing, server rendering, data loading and deployment, built from Vite plugins and environments.**
- **A framework must be in a page once.** "Invalid hook call" means two Reacts.
- **A library makes its framework external, and a peer dependency.** Library mode bundles everything unless told not to.
- **For two installed copies: `npm ls react`, then `resolve.dedupe`.**
<!-- #endregion logbook -->
:::

## End of Part 6

That is the other gauges. You can render pages on a server and hydrate them, build for the browser, the station server and the edge from one config, write plugins that know where their code will run, publish a handbook with VitePress, and put Vue and React on the line, once each. You have reviewed four more of PORTER's patches.

Part 7, **Opening day**, is the last. It is about the line in service: timing it, upgrading it, a final audit of everything, and a capstone on someone else's code. It starts with [Timing the run](/part7/ch30-timing-the-run).
