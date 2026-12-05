---
chapter: 33
---

# Capstone: an unfamiliar codebase

::: mission
The Larkspur Line is open. A week later, Fernhaven Railway, at the far end of the branch, asks for help: their departures board was set up in a weekend by a contractor, from a template, and the contractor has gone. Fernhaven would like Larkspur to look after it. Edie says yes, if you say it is fit to take on.

This time there is no PORTER, and no list of findings to open afterwards. The project is not the railway's, it uses plain Vite and Vitest rather than Vite+, and nobody can tell you how it was meant to work. There is a bug report from Fernhaven's station staff, a README, and the code.

**You will do:** what a reviewer does on their first day with someone else's project: make it work as documented, reproduce a reported bug with a test before fixing it, and write a verdict that the people who own the project can act on.
:::

## Reading a project you did not write

An unfamiliar codebase is an audit without a list of promises. The passes still work, in a slightly different order:

1. **What does it say it is?** Read the README and `package.json` before any code. The README makes claims ("run `npm run ready` before every deploy"), and the scripts say what each command really runs. Note which tools it uses, and which versions (Chapter 31).
2. **Does it work as documented, from nothing?** Start from a fresh clone: install, then run exactly what the README says. A project that only works on the machine it was written on is the most common finding of all, and the first one to fix, because every other check depends on it (Chapter 24).
3. **What runs where?** Find the entry points: `index.html`, the script it loads, and the config. Follow the imports. Note what runs in the browser, what runs in Node, and what runs only in tests (Chapters 1 and 27).
4. **What does the passenger get?** Build it, and read `dist/`: the files, their sizes, and anything in them that should not be there (Chapters 5, 6 and 30).
5. **What do the tests promise?** Read the tests as a specification. What do they check? What would they miss? (Chapters 11 and 16)
6. **What is reported?** Bug reports are evidence. Reproduce each one with a test before changing the code, so that you know the test can see the bug, and so that the bug cannot come back unnoticed.

Write down what you find as you go, with the file and line. That list becomes the verdict.

## The project

The board is in `exercises/ch33/fernhaven-board`. Start with pass 1:

<<< @/../exercises/ch33/fernhaven-board/README.md{md:line-numbers}

<<< @/../exercises/ch33/fernhaven-board/package.json{json:line-numbers}

There is no `node_modules` of its own: the course's packages serve it, as they do every exercise. Pass 2:

```bash
cd exercises/ch33/fernhaven-board
```

```bash
npm run ready
```

## Exercise: Ready on a fresh clone

```bash
npm run next
```

<Track ex="33.1" />

`ready` does not pass, for two reasons, one in the tests and one in the build. Make it pass, without skipping or deleting a test, and without losing what the config was trying to do.

The check runs every test, counts them, and builds the board.

## Exercise: The reported bug

Fernhaven's station staff sent this, the week the board went up:

> Every morning the board shows the wrong trains at the top. At nine o'clock it had the 10:15 and the 10:40 first, and the 9:05 was halfway down. It sorts itself out after ten.

<Track ex="33.2" />

First write a test that shows the bug: it should fail on the code as it is. Then fix the code, and watch the test pass. The check adds a test of its own, runs yours on your fix, and then runs yours again on the board as Fernhaven sent it, where one of them must fail.

::: details Reference solutions (try first)
<<< @/../solutions/ch33/fernhaven-board/vite.config.ts

<<< @/../solutions/ch33/fernhaven-board/src/render.test.ts

<<< @/../solutions/ch33/fernhaven-board/src/board.ts

<<< @/../solutions/ch33/fernhaven-board/src/board.test.ts
:::

## Exercise: The verdict

Now the rest of the passes. Build the board, read `dist/`, read every file, and decide.

<Track ex="33.3" />

Fill in `VERDICT.md`, which is already in the project with its headings. It is for Edie and for Fernhaven, so write it the way the model verdicts in the audits were written: a decision first; then what must be fixed, each with its file and line, who would notice, and the fix; then what you would ask for; then what was done well, because that is what the next people should keep.

The check only reads the verdict's shape: a decision, placeholders filled in, at least three findings with a file and line, something done well, and the most serious problem in the project under "Must fix". Whether the rest of it is right is between you and the model below.

::: details A model verdict (write yours first)
<<< @/../solutions/ch33/fernhaven-board/VERDICT.md{md}
:::

Compare yours with it finding by finding. If you found something it does not have, check it, and if it holds, you have done what a review is for. If it found something you did not, find the pass that would have found it.

## Logbook

::: logbook
<!-- #region logbook -->
- **Start with the README and the scripts.** They are the project's promises about itself.
- **Make it work from a fresh clone, exactly as documented,** before judging anything else.
- **Reproduce a reported bug with a failing test, then fix it.** The test proves you found it, and keeps it found.
- **A verdict starts with a decision,** then what must change, with file and line, then what can wait, then what to keep.
- **The most serious finding is often not in the code that was asked about.** Read `.env`, the config and `dist/` as carefully as `src/`.
<!-- #endregion logbook -->
:::

## End of the line

That is the whole course: thirty-three stops, from an empty folder to a railway in service.

You started with a dev server and a single page, and learned what Vite does with each request, and what the build does differently: modules, assets, hot updates, modes and environment variables. You made up trains for production, with chunks, tree-shaking, caching and deployment. You learned to test with Vitest, from a first assertion to stand-ins, the DOM, a real browser and coverage. You opened the engine shed and wrote plugins. You moved the railway to Vite+, with one config for checking, testing, running tasks, monorepos and libraries. You rendered pages on a server, built for several environments, published a handbook with VitePress and put frameworks on the line. And you timed the run, upgraded old rolling stock, inspected the whole line and took on someone else's.

Along the way you reviewed twenty-nine of PORTER's patches and three of its whole projects, and found a mistake in every one. Not one of them failed to build. That was the point. A tool that builds is the start of a review, never its result, and the reviewer's question is always the one Wilf asks of a signal: not "is it showing green?", but "what does green mean here, and who checked?"

Where to go from here:

- **[vite.dev](https://vite.dev)**, **[vitest.dev](https://vitest.dev)** and **[viteplus.dev](https://viteplus.dev)**, and the changelogs of each. They change faster than any book, this one included. When a chapter here and the documentation disagree, the documentation is newer.
- **[Rolldown](https://rolldown.rs)** and **[Oxc](https://oxc.rs)**, for what happens underneath a build, and the plugins and frameworks you use, read as code.
- **[The reviewer's logbook](/appendix/logbook)**, every chapter's checklist on one page. Keep it open beside the next pull request, whoever wrote it.

The trains are running. Mind the gap.
