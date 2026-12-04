import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, test } from 'vitest'
import { exercise, signal } from '../support/rail'

const dir = exercise('ch33/fernhaven-board')

/** The bullets under a heading that starts with `title`. */
function section(text: string, title: string): string[] {
  const start = text.search(new RegExp(`^## ${title}`, 'm'))
  if (start === -1) return []
  const rest = text.slice(start).split('\n').slice(1)
  const end = rest.findIndex((line) => line.startsWith('## '))
  return (end === -1 ? rest : rest.slice(0, end)).filter((line) => /^\s*[-*\d]/.test(line))
}

const FILE_LINE = /(\.env|[\w./-]+\.(ts|json|html|md)):\d+/

describe('33.3 The verdict', () => {
  test('VERDICT.md has a decision, and every placeholder is filled in', () => {
    const file = join(dir, 'VERDICT.md')
    signal(existsSync(file), 'there is no VERDICT.md')
    const text = readFileSync(file, 'utf8')
    signal(!/^\s*[-*]?\s*_.*_\s*$/m.test(text) && !text.includes('_Ready /'), 'VERDICT.md still has a placeholder in it (a line in _underscores_)')
    const decision = text.match(/^Decision:\s*\**\s*(Ready with conditions|Not ready|Ready)\b/im)?.[1]
    signal(decision, 'the Decision line should say Ready, Ready with conditions, or Not ready')
    signal(decision?.toLowerCase() !== 'ready', 'Ready, with nothing to fix first? Look again at what every visitor downloads')
  })

  test('the findings say where they are', () => {
    const text = readFileSync(join(dir, 'VERDICT.md'), 'utf8')
    const must = section(text, 'Must fix')
    const also = section(text, 'Also raised')
    signal(must.length >= 1, 'nothing under "Must fix"')
    const placed = [...must, ...also].filter((line) => FILE_LINE.test(line))
    signal(placed.length >= 3, `${placed.length} findings name a file and line (such as src/board.ts:13): a reviewer should be able to go straight to each one. Name at least three`)
    signal(section(text, 'What was done well').length >= 1, 'say what was done well, too: it is what the next people should keep')
  })

  test('the verdict includes the most serious problem in the project', () => {
    const must = section(readFileSync(join(dir, 'VERDICT.md'), 'utf8'), 'Must fix').join('\n')
    signal(/VITE_FEED_KEY|feed key|feed's key|the key/i.test(must), 'the most serious problem is not under "Must fix". What does every visitor\'s browser download, and what does .env say about it?')
  })
})
