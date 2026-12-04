import { afterAll, describe, test } from 'vitest'
import { controlCopy, put, tail, vp } from '../support/control'
import { clean, exercise, signal } from '../support/rail'

const dir = exercise('ch22/e02-house-rules')
const copies: string[] = []
const copy = () => {
  const c = controlCopy(dir, 'house-rules')
  copies.push(c)
  return c
}
afterAll(() => copies.forEach(clean))

/** vp check --no-fmt on a copy with one more file in it. */
function checkWith(code: string) {
  const c = copy()
  put(c, 'src/extra.ts', code)
  return vp(c, ['check', '--no-fmt'])
}

describe('22.2 House rules', () => {
  test('== fails the check', () => {
    const run = checkWith("export const isQuay = (code: string): boolean => code == 'LKQ'\n")
    signal(run.code !== 0 && run.output.includes('eqeqeq'), `a file that compares with == passes vp check: turn on eqeqeq as an error:\n${tail(run)}`)
  })

  test('console.log fails the check, and console.error does not', () => {
    const log = checkWith("export function note(text: string): void {\n  console.log(text)\n}\n")
    signal(log.code !== 0 && log.output.includes('no-console'), `a file with console.log passes vp check: turn on no-console as an error:\n${tail(log)}`)
    const error = checkWith("export function problem(text: string): void {\n  console.error(text)\n}\n")
    signal(error.code === 0, `console.error should be allowed, for real problems: no-console takes { allow: ['error', 'warn'] }:\n${tail(error)}`)
    const warn = checkWith("export function careful(text: string): void {\n  console.warn(text)\n}\n")
    signal(warn.code === 0, `console.warn should be allowed too:\n${tail(warn)}`)
  })

  test('an explicit any fails the check', () => {
    const run = checkWith('export function parse(text: string): any {\n  return JSON.parse(text)\n}\n')
    signal(run.code !== 0 && run.output.includes('no-explicit-any'), `a function that returns any passes vp check: turn on typescript/no-explicit-any as an error:\n${tail(run)}`)
  })

  test('the lost property code follows the house rules', () => {
    const run = vp(copy(), ['check'])
    signal(run.code === 0, `vp check fails on the project's own code:\n${tail(run, 24)}`)
  })
})
