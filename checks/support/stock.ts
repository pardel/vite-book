import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, symlinkSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { json } from './control'

export interface Used {
  code: number | null
  output: string
}

/**
 * Use a built library the way another project would: from a folder with
 * the library in its node_modules, by its package name, with Node.
 */
export function useLibrary(lib: string, code: string, kind: 'import' | 'require'): Used {
  const name: string = json(lib, 'package.json').name
  const user = join(lib, '.user')
  const link = join(user, 'node_modules', name)
  if (!existsSync(link)) {
    mkdirSync(join(link, '..'), { recursive: true })
    symlinkSync(relative(join(link, '..'), lib), link, 'dir')
  }
  const file = join(user, kind === 'import' ? 'use.mjs' : 'use.cjs')
  writeFileSync(file, code)
  const result = spawnSync(process.execPath, [file], { cwd: user, encoding: 'utf8' })
  return { code: result.status, output: `${result.stdout}${result.stderr}`.trim() }
}

/** Every file a package.json says the package has, that is not there. */
export function missingFiles(lib: string): string[] {
  const pkg = json(lib, 'package.json')
  const paths: string[] = []
  const walk = (value: unknown) => {
    if (typeof value === 'string') paths.push(value)
    else if (value && typeof value === 'object') Object.values(value).forEach(walk)
  }
  for (const field of ['main', 'module', 'types', 'typings', 'exports']) walk(pkg[field])
  return paths.filter((path) => path.startsWith('./') && !path.includes('*') && !existsSync(join(lib, path)))
}
