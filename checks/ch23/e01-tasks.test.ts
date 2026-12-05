import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterAll, describe, test } from 'vitest'
import { controlCopy, tail, vp } from '../support/control'
import { clean, exercise, signal } from '../support/rail'

const dir = exercise('ch23/e01-tasks')
const c = controlCopy(dir, 'tasks')
afterAll(() => clean(c))

const timetable = () => JSON.parse(readFileSync(join(c, 'dist/timetable.json'), 'utf8'))

describe('23.1 Tasks', () => {
  test('vp run site makes the timetable, then builds the site', () => {
    const run = vp(c, ['run', 'site'])
    signal(run.code === 0, `vp run site failed:\n${tail(run)}`)
    signal(existsSync(join(c, 'dist/index.html')), 'vp run site did not build the site into dist/')
    signal(existsSync(join(c, 'dist/timetable.json')), 'dist/ has no timetable.json: the timetable task must run before the build, which copies public/')
    signal(timetable().LKQ?.length === 2, 'dist/timetable.json does not have the two departures from LKQ')
  })

  test('the second run replays both tasks from the cache', () => {
    const run = vp(c, ['run', 'site'])
    signal(run.code === 0, `the second run failed:\n${tail(run)}`)
    signal(/2\/2 cache hit/.test(run.output), `the second run should replay both tasks from the cache. Tasks in run.tasks are cached; scripts in package.json are not:\n${tail(run)}`)
  })

  test('a cache hit puts back what the tasks wrote', () => {
    rmSync(join(c, 'dist'), { recursive: true, force: true })
    rmSync(join(c, 'public/timetable.json'), { force: true })
    const run = vp(c, ['run', 'site'])
    signal(/cache hit/.test(run.output), `with nothing changed, the run should be a cache hit:\n${tail(run)}`)
    signal(existsSync(join(c, 'dist/index.html')) && existsSync(join(c, 'public/timetable.json')), 'after a cache hit, dist/ and public/timetable.json should be back')
  })

  test('a changed CSV file runs both tasks again', () => {
    writeFileSync(join(c, 'data/LKQ.csv'), 'time,to,platform\n09:12,Bramble Junction,1\n09:40,Saltmarsh Halt,2\n10:05,Bramble Junction,1\n')
    const run = vp(c, ['run', 'site'])
    signal(/cache miss: 'data\/LKQ\.csv' modified/.test(run.output), `after data/LKQ.csv changed, the timetable task should run again:\n${tail(run)}`)
    signal(timetable().LKQ?.length === 3, 'the built timetable.json does not have the new departure')
  })
})
