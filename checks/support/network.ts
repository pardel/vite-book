import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

/** Every .js file under a folder, joined. */
export function bundle(dir: string): string {
  return readdirSync(dir, { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith('.js') || file.endsWith('.mjs'))
    .map((file) => readFileSync(join(dir, file), 'utf8'))
    .join('\n')
}

/** The order in which `vp run` started each package's task, from its output. */
export function order(output: string): string[] {
  return [...output.matchAll(/^~\/(\S+)\$/gm)].map((m) => m[1])
}
