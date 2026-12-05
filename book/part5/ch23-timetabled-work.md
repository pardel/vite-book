---
chapter: 23
---

# Timetabled work

::: mission
Every push to the railway's repository builds the timetable, builds the site, checks the code and runs the tests, in that order, from nothing, and takes forty seconds. Most pushes change one file. A railway does not re-lay the whole line because one sleeper was replaced: it does the work the change needs, in the order the work depends on.

**You will learn:** what `vp run` runs, how tasks are defined and ordered, what the task cache remembers and how it decides a task needs to run again, which tasks should never be cached, and how environment variables reach a cached task.

**You will catch:** a build moved into the cache, which no longer sees the variable that says which timetable to build.
:::

## Running tasks

`vp run` runs a **task**. Without a name, it lists the tasks it knows:

```bash
npx vp run           # list them
npx vp run build     # run one
npx vpr build        # the same
```

It knows two kinds:

| | Where | Cached? |
|---|---|---|
| **Scripts** | `scripts` in `package.json` | No, unless you ask |
| **Tasks** | `run.tasks` in `vite.config.ts` | Yes, unless you say not |

A script is what `npm run` runs, and `vp run` runs it the same way. A task in the config can say more about itself:

```ts
run: {
  tasks: {
    timetable: 'node scripts/timetable.mjs',
    site: {
      command: 'vp build',
      dependsOn: ['timetable'],
    },
  },
},
```

- **`command`** is what to run. A string on its own is a task with only a command.
- **`dependsOn`** lists tasks that must finish first. `vp run site` runs `timetable`, then `site`. `--ignore-depends-on` skips them.
- **`cache`** says how to cache it, or `false` for not at all.
- **`cwd`** runs it in another folder.

A task and a script cannot have the same name: `Task …#build conflicts with a package.json script of the same name`. And unknown keys are an error, not ignored: Turborepo's `inputs`, `outputs` and `passThroughEnv` fail with `unknown field`, so a configuration copied from another tool fails loudly instead of quietly doing nothing.

::: warning vp test and vp run test
`vp test` is the built-in command, which runs Vitest. `vp run test` (or `vpr test`) runs the `test` **script**, which might do anything. `vp` says so when both exist: `note: You are running vp test as a Vite+ built-in command. If you meant to run the test npm script, use vpr test instead.`
:::

## Exercise: Tasks

```bash
npm run next
```

<Track ex="23.1" />

The timetable site is built in two steps. Make them two tasks, with the second depending on the first, and run them twice:

```text
$ npx vp run site
timetable.json: 2 stations

$ vp build ◉ cache hit, replaying
✓ built in 39ms

---
vp run: 2/2 cache hit (100%), 2/2 successful, 284ms saved.
```

## What the cache remembers

Vite+'s task runner is called **Vite Task**. When a cached task runs, it records:

- **the command**, with its arguments;
- **every file the command read**, and every file it looked for and did not find. Vite Task watches the process as it runs, so nobody has to list a task's inputs: if `vp build` read `src/main.ts`, `src/main.ts` is an input;
- **the environment variables the task declares**, and no others (below);
- **what it printed**, and **every file it wrote**.

Next time, if the command is the same, no input file has changed and no declared variable has changed, the task does not run. Vite Task prints what it printed last time and **puts back the files it wrote**, so `dist/` is restored even if it was deleted. Otherwise it says why it is running the task:

```text
$ node scripts/timetable.mjs ○ cache miss: 'data/FPK.csv' modified, executing
```

Some details:

- **A failed task is not cached.** It runs again next time.
- **`a && b` is two tasks**, cached separately, so `vp lint && vp fmt --check` replays the lint if only the formatting failed.
- **The cache is in `node_modules/.vite/task-cache`.** `vp cache clean` empties it.
- **`vp run --dry-run site`** says what would run and what would be replayed, without running anything. `-v` prints a summary of each task, `-vv` lists the inputs it tracked, and `vp run --last-details` shows the last run's.
- **Scripts can be cached too**, with `run: { cache: true }` in the root config, or `vp run --cache` for one run. `--no-cache` runs everything.

## What should not be cached

A cache hit is a promise: *running this again would print the same thing and write the same files.* That is true of a build, a type check or a test run. It is not true of:

- tasks whose point is a **side effect**: publishing, deploying, sending an email, uploading coverage;
- tasks that depend on **the time**, **the network** or anything else outside the project's files: fetching a live feed, checking links on other sites;
- **long-running** tasks, such as a dev server.

For those, `cache: false`.

## Exercise: Publish

<Track ex="23.2" />

`publish` sends the built site to the railway's web server. Run it twice, and read `published.log` after each run.

::: details Reference solutions (try first)
<<< @/../solutions/ch23/e01-tasks/vite.config.ts

<<< @/../solutions/ch23/e02-publish/vite.config.ts
:::

## Environment variables

Files are tracked automatically. Environment variables are not, because a process cannot be watched reading them. So Vite Task does the safe thing: **a cached task runs with only the variables it declares**. Everything else is removed from its environment.

```ts
site: {
  command: 'vp build',
  cache: {
    env: ['NORTHERN_HEIGHTS_EDITION'],
  },
},
```

- **`env`** lists variables that are inputs: the task sees them, and a change to one runs the task again (`cache miss: env 'NORTHERN_HEIGHTS_EDITION' changed`). Wildcards work: `'NORTHERN_HEIGHTS_*'`. A `!` in front excludes one.
- **`untrackedEnv`** lists variables the task may see, but that are not inputs: a change to one does **not** run the task again. That is for things that do not change the result, such as a token the task needs to reach a service. For anything that changes the output, it gives you stale builds.
- **`vp build` declares `VITE_*` itself**, because Vite puts those into the bundle (Chapter 5). Other variables, read by `vite.config.ts`, it cannot know about.

Variables that every program needs, such as `PATH` and `HOME`, are passed through.

<Quiz id="q-23-1">

A task runs `node scripts/feed.mjs`, which reads `FEED_URL` from the environment and downloads the day's departures. It is in `run.tasks`, with no `cache` setting. What happens on the second run, with the same `FEED_URL`?

- [ ] It downloads the departures again, because the script reads the network
  - Vite Task tracks files, the command and declared variables. It does not know the script used the network.
- [x] It is replayed from the cache, and on the first run the script did not see `FEED_URL` at all
  - The variable is not declared, so it was removed from the task's environment, and nothing the task read has changed. This task should be `cache: false`: its output depends on the network, and declaring `FEED_URL` would not change that.
- [ ] It fails, because `FEED_URL` is not declared
  - Vite Task does not fail a task for reading a variable it did not declare. The variable is simply not there.

</Quiz>

## Patch review: the winter timetable

::: porter
The site's build now runs as a cached task, so CI takes four seconds instead of forty when nothing has changed. CI still sets `NORTHERN_HEIGHTS_EDITION` for each build, as before, so the edition works the same way.
:::

On the first of November, CI ran `NORTHERN_HEIGHTS_EDITION=winter npx vp run site`, and published a site that said **The summer timetable**. Passengers checked the summer times all week. The build log was green, and said `cache hit, replaying`.

Here is the config. One line is missing something.

<Review id="r-23" flaw="15" nudge="What environment does a cached task run in? What does the cache know has changed?">

```ts:line-numbers
import { defineConfig } from 'vite-plus'

// Which timetable the site shows. CI sets NORTHERN_HEIGHTS_EDITION for each
// build: summer from May, winter from November.
const edition = process.env.NORTHERN_HEIGHTS_EDITION ?? 'summer'

export default defineConfig({
  define: {
    __EDITION__: JSON.stringify(edition),
  },
  fmt: { semi: false, singleQuote: true },
  run: {
    tasks: {
      // Cached: CI builds in seconds when nothing has changed.
      site: 'vp build',
    },
  },
})
```

<div class="verdict">

**Line 15 caches a build that depends on `NORTHERN_HEIGHTS_EDITION`, without declaring it.** Two things follow, and both are silent:

1. **The task never sees the variable.** A cached task runs with only the variables it declares, so `process.env.NORTHERN_HEIGHTS_EDITION` on line 5 is `undefined`, and the `?? 'summer'` fills in. Every build since this change has been the summer timetable, including the ones in summer, which is why nobody noticed.
2. **The cache cannot know it changed.** On the first of November, nothing in the project had changed, so the build was replayed: the same summer bundle, with the log from last time.

Before the change, `vp build` ran directly, in CI's full environment, and the variable got through. Caching it changed what it did, which is not what a cache should ever do, and the build said nothing, because from where it stood nothing was wrong.

Declare the variable as an input:

```ts
site: {
  command: 'vp build',
  cache: { env: ['NORTHERN_HEIGHTS_EDITION'] },
},
```

Now the task sees it, and a new edition is a cache miss: `cache miss: env 'NORTHERN_HEIGHTS_EDITION' changed, executing`. A return to the summer edition next May will be a cache hit, from the summer build in the cache.

Two other fixes would work, and say something different. `untrackedEnv: ['NORTHERN_HEIGHTS_EDITION']` would let the build see the variable but not track it, so November's build would still be replayed from October's: worse, because now it looks deliberate. And renaming it `VITE_NORTHERN_HEIGHTS_EDITION`, which `vp build` tracks itself, would work too, but would also put it in `import.meta.env` in the browser, which is fine for an edition and is not a habit to get into.

The fallback on line 5 made it worse. Without `?? 'summer'`, the first cached build would have been visibly wrong in May, and someone would have looked. A default for a value that CI must always set hides the day it is not set.

</div>
</Review>

```bash
npm run check 23.3
```

<Track ex="23.3" />

The check builds the winter timetable, then the summer one, then the summer one again, and reads the edition from the bundle each time.

::: details Reference solution (try first)
<<< @/../solutions/ch23/e03-porter-edition/vite.config.ts
:::

## Logbook

::: logbook
<!-- #region logbook -->
- **Tasks in `run.tasks` are cached. Scripts are not**, unless `run.cache` or `--cache` says so.
- **`dependsOn` orders tasks.** `vp run --dry-run` shows what would run, and what would be replayed.
- **A cache hit replays the output and puts back the files.** That is a promise that running it again would change nothing.
- **Never cache a side effect**, or anything that depends on the time or the network: `cache: false`.
- **A cached task sees only the variables it declares.** Every variable that changes the result goes in `cache.env`.
- **`untrackedEnv` is for variables that do not change the result.** For anything else, it is a stale build waiting to happen.
- **A default for a value CI must always set hides the day it is not set.**
<!-- #endregion logbook -->
:::

Next: [The network](/part5/ch24-the-network), where the railway's projects move into one repository, and PORTER finds a shortcut between them.
