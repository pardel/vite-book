#!/usr/bin/env node
// The signal box: shows which exercises pass and runs their checks.
//
//   npm run signals          every exercise, green or red
//   npm run next             check the first exercise that is not green yet
//   npm run check 1.2        check one exercise
//   npm run hint [1.2]       one more hint (for the next exercise if no id)
//   npm run solution 1.2     print the reference solution
//   npm run yard 1.2         open an exercise in Vite's dev server
//
// The checks are ordinary Vitest tests in checks/. This script runs Vitest
// for you and draws the board.
import { spawnSync, spawn } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const repo = join(dirname(fileURLToPath(import.meta.url)), '..')
const manifest = JSON.parse(readFileSync(join(repo, 'signal/manifest.json'), 'utf8'))
const stateDir = join(repo, '.signal')
const vitestBin = join(repo, 'node_modules/vitest/vitest.mjs')
const viteBin = join(repo, 'node_modules/vite/bin/vite.js')

// ------------------------------------------------------------------ colour
const tty = process.stdout.isTTY && !process.env.NO_COLOR
const paint = (code) => (text) => (tty ? `\x1b[${code}m${text}\x1b[0m` : text)
const green = paint('32')
const red = paint('31')
const amber = paint('33')
const dim = paint('2')
const bold = paint('1')

const chapters = manifest.chapters.filter((chapter) => chapter.exercises?.length)
const exercises = chapters.flatMap((chapter) => chapter.exercises)

function find(id) {
  const ex = exercises.find((e) => e.id === id)
  if (!ex) {
    console.error(`There is no exercise ${bold(id)}. They are numbered like 1.2: chapter, then exercise.`)
    process.exit(1)
  }
  return ex
}

if (!existsSync(vitestBin)) {
  console.error(`The course's tools are not installed yet. Run ${bold('npm install')} first.`)
  process.exit(1)
}

// ------------------------------------------------------------ run checks
/** Run checks quietly and return a Map of check file -> passed. */
function runQuietly(checks) {
  mkdirSync(stateDir, { recursive: true })
  const report = join(stateDir, 'report.json')
  spawnSync(process.execPath, [vitestBin, 'run', '--reporter=json', `--outputFile=${report}`, ...checks], {
    cwd: repo,
    stdio: 'ignore',
  })
  const results = new Map()
  if (!existsSync(report)) return results
  for (const file of JSON.parse(readFileSync(report, 'utf8')).testResults) {
    results.set(relative(repo, file.name).split('\\').join('/'), file.status === 'passed')
  }
  return results
}

/** Run one check where you can see Vitest's own report. Returns true if it passed. */
function runVisibly(ex) {
  console.log(dim(`Running: npx vitest run ${ex.check}\n`))
  const result = spawnSync(process.execPath, [vitestBin, 'run', ex.check], { cwd: repo, stdio: 'inherit' })
  return result.status === 0
}

function firstRed(results) {
  return exercises.find((ex) => !results.get(ex.check))
}

// ------------------------------------------------------------------ board
function board() {
  process.stdout.write(dim('Checking every exercise…'))
  const results = runQuietly([])
  process.stdout.write('\r' + ' '.repeat(30) + '\r')

  console.log(bold('\n  NORTHERN HEIGHTS · SIGNAL BOX\n'))
  let lastPart = 0
  for (const chapter of chapters) {
    if (chapter.part !== lastPart) {
      const part = manifest.parts.find((p) => p.n === chapter.part)
      console.log(`  ${amber(`Part ${part.n}`)} ${part.title}`)
      lastPart = chapter.part
    }
    const lamps = chapter.exercises.map((ex) => (results.get(ex.check) ? green('●') : red('●'))).join(' ')
    const done = chapter.exercises.filter((ex) => results.get(ex.check)).length
    const label = `${String(chapter.n).padStart(3)}  ${chapter.title}`.padEnd(32)
    console.log(`  ${label} ${lamps}  ${dim(`${done}/${chapter.exercises.length}`)}`)
  }
  const passed = exercises.filter((ex) => results.get(ex.check)).length
  console.log(`\n  ${passed} of ${exercises.length} signals green.`)
  const next = firstRed(results)
  if (next) {
    console.log(`  Next: ${bold(next.id)} ${next.title}  ${dim(join(next.dir, next.edit[0]))}`)
    console.log(`  Run ${bold('npm run next')} to check it.\n`)
  } else {
    console.log(green('  Every signal is green. The line is clear.\n'))
  }
}

// ------------------------------------------------------------------ next
function next() {
  process.stdout.write(dim('Finding the first red signal…'))
  const results = runQuietly([])
  process.stdout.write('\r' + ' '.repeat(40) + '\r')
  const ex = firstRed(results)
  if (!ex) {
    console.log(green('Every signal is green. ') + 'Read on in the book for the next chapter.')
    return
  }
  check(ex.id)
}

// ------------------------------------------------------------------ check
function check(id) {
  const ex = find(id)
  console.log(`${bold(ex.id)} ${ex.title}`)
  console.log(`Edit: ${ex.edit.map((file) => join(ex.dir, file)).join(', ')}\n`)
  const passed = runVisibly(ex)
  if (passed) {
    console.log(green(`\n● ${ex.id} is green.`) + ` ${dim('npm run next')} for the next one.`)
  } else {
    console.log(red(`\n● ${ex.id} is still red.`) + ` Read the messages above, or ${bold(`npm run hint ${ex.id}`)}.`)
    if (existsSync(join(repo, ex.dir, 'index.html')) || existsSync(join(repo, ex.dir, 'site/index.html'))) {
      console.log(dim(`To try it in the browser: npm run yard ${ex.id}`))
    }
  }
  process.exitCode = passed ? 0 : 1
}

// ------------------------------------------------------------------ hint
function hint(id) {
  let ex
  if (id) ex = find(id)
  else {
    process.stdout.write(dim('Finding the first red signal…'))
    ex = firstRed(runQuietly([]))
    process.stdout.write('\r' + ' '.repeat(40) + '\r')
    if (!ex) return console.log('Every signal is green: no hints needed.')
  }
  mkdirSync(stateDir, { recursive: true })
  const file = join(stateDir, 'hints.json')
  const seen = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {}
  const shown = Math.min((seen[ex.id] ?? 0) + 1, ex.hints.length)
  seen[ex.id] = shown
  writeFileSync(file, JSON.stringify(seen, null, 2))

  console.log(`${bold(ex.id)} ${ex.title}\n`)
  ex.hints.slice(0, shown).forEach((text, i) => console.log(`${amber(`Hint ${i + 1} of ${ex.hints.length}.`)} ${text}\n`))
  if (shown < ex.hints.length) console.log(dim(`Run the same command again for another hint.`))
  else console.log(dim(`That was the last hint. The reference solution: npm run solution ${ex.id}`))
}

// ---------------------------------------------------------------- solution
function solution(id) {
  if (!id) {
    console.error('Which exercise? For example: npm run solution 1.2')
    process.exit(1)
  }
  const ex = find(id)
  const dir = join(repo, ex.dir.replace(/^exercises\//, 'solutions/'))
  console.log(`${bold(ex.id)} ${ex.title}: reference solution`)
  console.log(dim('Your version does not have to match. If your check passes, it is right.\n'))
  const walk = (folder) =>
    readdirSync(folder).flatMap((name) => {
      const path = join(folder, name)
      return statSync(path).isDirectory() ? walk(path) : [path]
    })
  // Exercises that share a folder (an audit) list their own files, so
  // that one finding's solution does not give away the others.
  const files = ex.solution ? ex.solution.map((file) => join(dir, file)) : walk(dir)
  for (const path of files) {
    console.log(amber(`── ${relative(repo, path).replace(/^solutions\//, 'exercises/')}`))
    console.log(readFileSync(path, 'utf8'))
  }
  for (const file of ex.remove ?? []) console.log(amber(`── ${ex.dir}/${file}: delete it`))
}

// ------------------------------------------------------------------ yard
function yard(id) {
  if (!id) {
    console.error('Which exercise? For example: npm run yard 1.1')
    process.exit(1)
  }
  const ex = find(id)
  const dir = join(repo, ex.dir)
  const hasPage = existsSync(join(dir, 'index.html')) || existsSync(join(dir, 'vite.config.ts'))
  if (!hasPage) {
    console.error(`${ex.id} has no page to open. Its check is the way to try it: npm run check ${ex.id}`)
    process.exit(1)
  }
  console.log(`${bold(ex.id)} ${ex.title}: starting Vite in ${ex.dir}`)
  console.log(dim(`This is the same as running \`npx vite\` in that folder. Press Ctrl+C to stop.\n`))
  const child = spawn(process.execPath, [viteBin, '--open'], { cwd: dir, stdio: 'inherit' })
  child.on('exit', (code) => process.exit(code ?? 0))
}

// ------------------------------------------------------------------ main
const [command = 'board', arg] = process.argv.slice(2)
const commands = { board, next, check, hint, solution, yard }
if (!commands[command]) {
  console.error(`Unknown command ${command}. Try: signals, next, check, hint, solution, yard.`)
  process.exit(1)
}
if (command === 'check' && !arg) {
  console.error('Which exercise? For example: npm run check 1.2   (or npm run next)')
  process.exit(1)
}
commands[command](arg)
