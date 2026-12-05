# Authoring the Northern Heights Line

How the course fits together, and how to add to it without breaking it.

## The pieces

| Piece | Where | Notes |
|---|---|---|
| Manifest | `signal/manifest.json` | The single list of parts, chapters and exercises. The signal box, the book's sidebar, the timetable and the route map all read it. |
| Chapter | `book/partN/chNN-slug.md` | Its path must match the chapter's `page` in the manifest. The sidebar shows a chapter once the file exists. |
| Exercise | `exercises/chNN/eNN-slug/` | A complete, small Vite project in its unsolved state. |
| Solution | `solutions/chNN/eNN-slug/` | Only the files that change, at the same relative paths. New files (such as a renamed stylesheet or `.env.staging`) go here too. |
| Check | `checks/chNN/eNN-slug.test.ts` | Vitest tests that decide whether the exercise is done. |

## Adding an exercise

1. Write the exercise folder, starting from a copy of a similar one. Keep it small: one idea, a few files.
2. Write the check. Test what Vite **produces**, not what the learner typed: build output, dev-server output, hot-update behaviour. Read source only for things that cannot be seen any other way (for example, "the base comes from `BASE_URL`, not a hard-coded string").
3. Write the solution files.
4. Add the exercise to the manifest: `id`, `title`, `dir`, `edit` (the files the learner should open, most important first), `check`, and three `hints` that go from a nudge to the answer. When several exercises share one folder, as in an audit, give each a `solution` list of its own solution files, so that `npm run solution` for one finding does not print the fixes for the others. A solution that deletes files (a config merged into another) lists them in `remove`: `npm run verify` deletes them from the solved copy, and `npm run solution` tells the learner to.
5. Run `npm run verify`. Every check file must fail against the exercises and pass with the solutions copied over them.

### The check helpers

`checks/support/rail.ts` has everything the checks share. Its comments are written for learners, who may read it.

| Helper | Use |
|---|---|
| `buildExercise(dir, { mode, config })` | A real `vite build`, in memory. Returns files, warnings and any error. Files in `public/` are not in the result. |
| `servedCode(dir, url)` | What the dev server sends the browser for one URL. |
| `withDevServer(dir, fn)` | A dev server with no port, for anything else. |
| `withHotRunner(dir, fn)` | Runs modules through a dev server with HMR, in Node. `save(file)` resolves to `'update'` or `'full-reload'`. |
| `fakePage()` | Just enough `document` for page modules to run under `withHotRunner`. |
| `signal(condition, message)` | An assertion with a plain-English message and no diff. Use it whenever the value is a whole file. |

Part 5's checks run Vite+ from the command line, with the helpers in `checks/support/control.ts`:

| Helper | Use |
|---|---|
| `controlCopy(dir)` | A copy of an exercise in `.signal/runs/`, with an empty `.git` folder (Oxlint and Oxfmt skip git-ignored files, and `.signal/` is ignored), and its `workspace:*` dependencies linked. |
| `vp(dir, args, env)` | Runs `vp` there, without the variables that switch it to its shorter output for AI agents, and with `node_modules/.bin` on the `PATH` for scripts that call `vp`. |
| `put(copy, file, text)` | Adds a file to a copy: a mutant that the learner's config must reject. Write mutants formatted the project's way, and run `check --no-fmt`, so that only the rule under test can fail them. |

`checks/support/stock.ts` uses a built library from another folder, by its package name, as its users would.

Write failure messages that say what is wrong in the learner's terms ("the bundle still asks for a URL under /src/"), never only what was expected. Do not print bundles: some exercises put secrets in them on purpose.

## Writing a chapter

Each chapter is one sitting of 30 to 45 minutes. The usual shape:

1. Frontmatter `chapter: N`, then the `# Title`. The station sign and route strip are drawn from the manifest.
2. A `::: mission` box: the railway's problem, **You will learn**, **You will catch**.
3. Short sections, each one idea, with real commands and real output.
4. Checkpoints (`<Quiz>`) where the reader can predict before being told. Each wrong answer gets a reason, not just "no".
5. Exercises, each with `<Track ex="N.M" />`, then a collapsed `::: details Reference solutions (try first)` that includes solution files with `<<< @/../solutions/…`.
6. The patch review: a `::: porter` box, a sentence on what went wrong on the railway, and a `<Review>` with one flawed line.
7. A logbook box, then a link to the next chapter.

### Components and containers

```md
::: porter
PORTER's own words: confident, polite, and a little out of date.
:::

::: compare If you have used webpack
For readers coming from another tool.
:::

::: logbook
<!-- #region logbook -->
- **The thing to look for.** Why.
<!-- #endregion logbook -->
:::
```

The region markers are required: the appendix logbook includes each chapter's region. Add a matching include to `book/appendix/logbook.md` when a chapter is written.

```md
<Quiz id="q-3-2">

The question.

- [ ] A wrong answer
  - Why it is wrong.
- [x] The right answer
  - Why it is right, and what to take away.

</Quiz>
```

````md
<Review id="r-3" flaw="6" nudge="A hint shown after a wrong click.">

```ts:line-numbers
…the patch, with the flaw on line 6…
```

<div class="verdict">

**Line 6 does the wrong thing.** Then the explanation and the fix.

</div>
</Review>
````

Quiz and review ids must be unique across the book: progress is stored under them.

## House style

- British English. Short sentences. No "easy", "simply", "just", "obviously" or "of course".
- Every command, output and behaviour in the book was run against the pinned versions. If you cannot run it, do not claim it. Write "Vite 8.4" when a behaviour may change.
- PORTER's patches always build. The flaw is plausible, usually an idiom that was right a few years ago, and visible in one line. PORTER explains its reasoning, and the reasoning is half right: the verdict says which half.
- Every PORTER idiom also goes in `book/appendix/phrasebook.md`.
- The people (Edie, Wilf, Anwen, Tomasz) are colleagues, not jokes. The railway's problems should be the reason for each lesson.

## Before you push

```bash
npm run verify
```

```bash
npm run book:build
```

The book build fails on a dead link, so link to the next chapter only once it exists. Look at new pages in both light and dark mode, and at a phone width.
