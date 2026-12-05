# Setup

You need three things: Node.js, git and an editor. If you already have them, this takes two minutes.

## Node.js 22.12 or newer

Vite 8 runs on Node.js 20.19 or newer, and Vitest 5 on 22.12 or newer, so this course asks for **Node.js 22.12+** (24 is a good choice). Check what you have:

```bash
node --version
```

If it prints `v22.12.0` or higher, you are ready. If not, install the current LTS release from [nodejs.org](https://nodejs.org), or with a version manager such as `fnm`, `nvm` or `mise`.

::: compare A note on Vite+
In Part 5 you will meet **Vite+**, whose `vp` command runs Vite, Vitest, a linter, a formatter and a task runner as one toolchain. You do not need it yet: it is installed with the course. The first four parts use plain `npm`, so that you can see each tool on its own before Vite+ ties them together.
:::

## The course repository

```bash
git clone https://github.com/pardel/vite-book.git
```

```bash
cd vite-book
```

```bash
npm install
```

That installs Vite, Vitest and VitePress at the exact versions this book was written against. Everything is local to the folder: nothing is installed globally.

Chapter 15 runs tests in a real browser, which Playwright downloads separately, once per machine (a few hundred megabytes). You can do it now or when you get there:

```bash
npx playwright install chromium
```

Now ask the signal box how you are doing:

```bash
npm run signals
```

```text
  NORTHERN HEIGHTS · SIGNAL BOX

  Part 1 The shunting yard
    1  First light                 ● ● ● ●  0/4
    2  Coupling                    ● ● ● ●  0/4
  ...
  Next: 1.1 Departure line  exercises/ch01/e01-departure-line/src/departure.ts
  Run npm run next to check it.
```

Every lamp is red, because you have not done anything yet. That is the starting state, and it means the checks work.

## The commands

| Command | What it does |
|---|---|
| `npm run signals` | Show every exercise, red or green |
| `npm run next` | Check the first exercise that is still red, and show why |
| `npm run check 1.2` | Check one exercise |
| `npm run hint` | One more hint for the next red exercise (`npm run hint 1.2` for a particular one) |
| `npm run solution 1.2` | Print a reference solution |
| `npm run yard 1.2` | Open an exercise in Vite's dev server, in your browser |

Behind each command is something you will learn to run yourself. `npm run check 1.2` runs `npx vitest run` on one test file, and `npm run yard 1.2` runs `npx vite` in the exercise's folder. The commands print what they run.

## How the repository is laid out

| Path | Contents |
|---|---|
| `exercises/chNN/` | One folder per exercise. Each is a small Vite project or module. These are the files you edit. |
| `checks/chNN/` | The Vitest tests that decide whether an exercise is done. Read them if you are curious; do not edit them. |
| `solutions/chNN/` | Reference solutions. Try first. |
| `book/` | This book, which is a VitePress site, which is a Vite app. |
| `signal/` | The signal box: `manifest.json` lists every chapter and exercise. |

## An editor

Any editor works. VS Code understands TypeScript, HTML and Vite configs without extensions, and the repository's `tsconfig.json` gives it Vite's types, so `import.meta.env` and `import.meta.hot` autocomplete.

## Reading the book locally (optional)

The book is in the repository too:

```bash
npm run book
```

That starts VitePress's dev server, which is Vite's dev server with a documentation theme. Edit a page under `book/` and watch the browser update without a reload. By Chapter 4 you will know exactly how it does that.

Next: [The timetable](/timetable), or straight to [Chapter 1](/part1/ch01-first-light).
