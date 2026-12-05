<script setup lang="ts">
// The "My progress" page: how far along the line you are, the days you have
// been learning, each part's progress and where to carry on. Everything is
// worked out from what progress.ts already saves: the time each checkpoint,
// patch review and exercise was done.
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { withBase } from 'vitepress'
import manifest from '../../../../signal/manifest.json'
import { data as pages, type ItemKind } from '../items.data'
import { progress } from '../progress'

const WEEKS = 26
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const ready = ref(false)
onMounted(() => (ready.value = true))

const pad = (n: number) => String(n).padStart(2, '0')
const dayKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())
const addDays = (d: Date, n: number) => {
  const out = new Date(d)
  out.setDate(out.getDate() + n)
  return out
}
const niceDate = (d: Date) =>
  `${d.getDate()} ${MONTHS[d.getMonth()]}${d.getFullYear() !== new Date().getFullYear() ? ` ${d.getFullYear()}` : ''}`
const plural = (n: number, word: string, many = `${word}s`) => `${n} ${n === 1 ? word : many}`

const KIND_LABEL: Record<ItemKind, string> = { checkpoint: 'Checkpoint', review: 'Patch review', exercise: 'Exercise' }

/** Every item on every written page, with where it lives. */
const items = computed(() => {
  const out: Record<string, { kind: ItemKind; chapter: (typeof manifest.chapters)[number] }> = {}
  for (const chapter of manifest.chapters) {
    const page = pages[chapter.page]
    if (!page) continue
    for (const id of page.ids) out[id] = { kind: page.kinds[id], chapter }
  }
  return out
})

const chapters = computed(() =>
  manifest.chapters
    .filter((c) => pages[c.page])
    .map((c) => {
      const ids = pages[c.page].ids
      const done = ids.filter((id) => progress.done[id])
      const last = done.reduce((latest, id) => {
        const at = progress.done[id].at ?? ''
        return at > latest ? at : latest
      }, '')
      return { ...c, total: ids.length, done: done.length, last, complete: ids.length > 0 && done.length === ids.length }
    }),
)

const totals = computed(() => {
  const all = Object.keys(items.value)
  const done = all.filter((id) => progress.done[id])
  const exercises = done.filter((id) => items.value[id].kind === 'exercise').length
  const allExercises = all.filter((id) => items.value[id].kind === 'exercise').length
  return {
    total: all.length,
    done: done.length,
    percent: all.length ? Math.round((100 * done.length) / all.length) : 0,
    exercises,
    allExercises,
    undated: done.filter((id) => !progress.done[id].at).length,
  }
})

/** Dated events: items done, with their time. */
const events = computed(() =>
  Object.entries(progress.done)
    .filter(([id, tick]) => tick.at && items.value[id])
    .map(([id, tick]) => ({ id, at: new Date(tick.at!) })),
)

const perDay = computed(() => {
  const out: Record<string, number> = {}
  for (const e of events.value) out[dayKey(e.at)] = (out[dayKey(e.at)] ?? 0) + 1
  return out
})

const streaks = computed(() => {
  const today = startOfDay(new Date())
  let current = 0
  let cursor = perDay.value[dayKey(today)] ? today : addDays(today, -1)
  while (perDay.value[dayKey(cursor)]) {
    current += 1
    cursor = addDays(cursor, -1)
  }
  const days = Object.keys(perDay.value).sort()
  let longest = 0
  let run = 0
  let prev: Date | null = null
  for (const k of days) {
    const d = new Date(`${k}T00:00:00`)
    run = prev && dayKey(addDays(prev, 1)) === k ? run + 1 : 1
    longest = Math.max(longest, run)
    prev = d
  }
  const weekStart = addDays(today, -((today.getDay() + 6) % 7)) // Monday
  const thisWeek = events.value.filter((e) => e.at >= weekStart).length
  return { current, longest, days: days.length, thisWeek, today, weekStart }
})

/** The last 26 weeks, one column per week, Monday at the top. */
const calendar = computed(() => {
  const { today, weekStart } = streaks.value
  const start = addDays(weekStart, -7 * (WEEKS - 1))
  const max = Math.max(0, ...Object.values(perDay.value))
  const level = (n: number) => (!n ? 0 : max <= 4 ? Math.min(4, n) : Math.min(4, Math.ceil((4 * n) / max)))
  const weeks = []
  let lastMonth = -1
  for (let w = 0; w < WEEKS; w++) {
    const monday = addDays(start, 7 * w)
    const label = monday.getMonth() !== lastMonth ? MONTHS[monday.getMonth()] : ''
    lastMonth = monday.getMonth()
    const days = []
    for (let d = 0; d < 7; d++) {
      const day = addDays(monday, d)
      const n = perDay.value[dayKey(day)] ?? 0
      const future = day > today
      days.push({
        key: dayKey(day),
        level: level(n),
        future,
        today: dayKey(day) === dayKey(today),
        title: future ? '' : `${n ? plural(n, 'thing') + ' done' : 'Nothing'} on ${niceDate(day)}`,
      })
    }
    weeks.push({ label, days })
  }
  return weeks
})

const scroller = ref<HTMLElement>()
watch([ready, scroller], async () => {
  await nextTick()
  if (scroller.value) scroller.value.scrollLeft = scroller.value.scrollWidth // show the latest weeks first
})

/** The chapter being worked on: the unfinished one with the most recent activity. */
const current = computed(() => {
  let best: (typeof chapters.value)[number] | null = null
  for (const c of chapters.value) {
    if (c.complete || !c.done) continue
    if (!best || c.last > best.last) best = c
  }
  return best ?? chapters.value.find((c) => !c.complete) ?? null
})

const parts = computed(() =>
  manifest.parts.map((part) => {
    const list = chapters.value.filter((c) => c.part === part.n)
    const total = list.reduce((s, c) => s + c.total, 0)
    const done = list.reduce((s, c) => s + c.done, 0)
    return {
      ...part,
      chapters: list,
      total,
      done,
      percent: total ? Math.round((100 * done) / total) : 0,
      complete: list.length > 0 && list.every((c) => c.complete),
      active: !!current.value && list.some((c) => c.n === current.value!.n),
    }
  }),
)

const recent = computed(() =>
  [...events.value]
    .sort((a, b) => b.at.getTime() - a.at.getTime())
    .slice(0, 8)
    .map((e) => {
      const item = items.value[e.id]
      const what = item.kind === 'exercise' ? `${KIND_LABEL.exercise} ${e.id.slice(3)}` : KIND_LABEL[item.kind]
      return { ...e, what, chapter: item.chapter, when: niceDate(e.at) }
    }),
)

const link = (page: string) => withBase(`/${page}`)
</script>

<template>
  <div class="nh-progress">
    <p v-if="!ready">Loading your progress…</p>

    <div v-else-if="!totals.done" class="nh-progress-empty">
      <p class="nh-progress-lead">Nothing done yet.</p>
      <p>
        Your progress grows here as you answer checkpoints, review PORTER's patches and tick exercises when
        <code>npm run check</code> goes green.
      </p>
      <p><a class="nh-progress-go" :href="link('setup')">Start with Setup</a> or go straight to <a :href="link('part1/ch01-first-light')">Chapter 1</a>.</p>
    </div>

    <template v-else>
      <section class="nh-progress-overview">
        <div class="nh-ring" :style="{ '--p': totals.percent }" role="img" :aria-label="`${totals.percent}% of the course done`">
          <strong>{{ totals.percent }}%</strong>
          <small>of the line</small>
        </div>
        <div class="nh-tiles">
          <div class="nh-tile"><strong>{{ totals.done }} / {{ totals.total }}</strong><span>checkpoints, reviews and exercises</span></div>
          <div class="nh-tile"><strong>{{ totals.exercises }} / {{ totals.allExercises }}</strong><span>exercises green</span></div>
          <div class="nh-tile"><strong>{{ streaks.days }}</strong><span>{{ streaks.days === 1 ? 'day' : 'days' }} on the line</span></div>
          <div class="nh-tile"><strong>{{ streaks.current }}</strong><span>day streak</span></div>
        </div>
      </section>

      <section>
        <h2>Your days on the line</h2>
        <div class="nh-cal">
          <div ref="scroller" class="nh-cal-scroll">
            <div class="nh-cal-months" aria-hidden="true">
              <span v-for="(w, i) in calendar" :key="i">{{ w.label }}</span>
            </div>
            <div class="nh-cal-body">
              <div class="nh-cal-weekdays" aria-hidden="true">
                <span v-for="(d, i) in ['Mon', '', 'Wed', '', 'Fri', '', '']" :key="i">{{ d }}</span>
              </div>
              <div
                class="nh-cal-grid"
                role="img"
                :aria-label="`Activity over the last ${WEEKS} weeks: ${plural(streaks.days, 'day')} with something done.`"
              >
                <template v-for="(w, i) in calendar" :key="i">
                  <span
                    v-for="d in w.days"
                    :key="d.key"
                    class="nh-cal-day"
                    :class="[`is-${d.level}`, { 'is-future': d.future, 'is-today': d.today }]"
                    :title="d.title"
                  />
                </template>
              </div>
            </div>
          </div>
          <div class="nh-cal-legend" aria-hidden="true">
            <span>Less</span>
            <span v-for="n in 5" :key="n" class="nh-cal-day" :class="`is-${n - 1}`" />
            <span>More</span>
          </div>
        </div>
        <p class="nh-progress-note">
          {{ streaks.thisWeek ? `This week: ${plural(streaks.thisWeek, 'thing')} done.` : 'Nothing done yet this week.' }}
          Longest streak: {{ plural(streaks.longest, 'day') }}.
          {{ streaks.current ? `Current streak: ${plural(streaks.current, 'day')}.` : 'Do something today to start a new streak.' }}
        </p>
        <p v-if="totals.undated" class="nh-progress-note">
          {{ plural(totals.undated, 'item') }} were done before dates were kept, so they count in your totals but not on the calendar.
        </p>
      </section>

      <section>
        <h2>Your parts</h2>
        <div class="nh-stages">
          <section
            v-for="part in parts"
            :key="part.n"
            class="nh-stage"
            :data-part="part.n"
            :class="{ 'is-active': part.active, 'is-complete': part.complete, 'is-future': !part.done && !part.active }"
            :aria-label="`Part ${part.n}: ${part.title}`"
          >
            <div class="nh-stage-head">
              <div>
                <small>Part {{ part.n }} · {{ part.subtitle }}</small>
                <h3>{{ part.title }}</h3>
              </div>
              <b :title="`${part.done} of ${part.total} done`">{{ part.percent }}%</b>
            </div>
            <span class="nh-stage-bar" aria-hidden="true"><span :style="{ width: part.percent + '%' }" /></span>
            <ul class="nh-stage-rows">
              <li
                v-for="c in part.chapters"
                :key="c.n"
                :class="{ 'is-complete': c.complete, 'is-current': current && c.n === current.n }"
              >
                <a :href="link(c.page)">{{ c.n }}. {{ c.title }}</a>
                <span v-if="c.complete" class="nh-stage-done">✓ {{ c.last ? niceDate(new Date(c.last)) : 'done' }}</span>
                <a v-else-if="current && c.n === current.n" class="nh-stage-go" :href="link(c.page)">
                  {{ c.done }}/{{ c.total }} · Continue
                </a>
                <span v-else-if="c.total" class="nh-stage-count">{{ c.done }}/{{ c.total }}</span>
              </li>
            </ul>
          </section>
        </div>
      </section>

      <section>
        <h2>Recently done</h2>
        <ul v-if="recent.length" class="nh-recent">
          <li v-for="r in recent" :key="r.id">
            <a :href="link(r.chapter.page)">{{ r.what }}, {{ r.chapter.n }}. {{ r.chapter.title }}</a>
            <span>{{ r.when }}</span>
          </li>
        </ul>
        <p v-else>What you do next will be listed here.</p>
      </section>
    </template>
  </div>
</template>

<style>
.nh-progress h2 { margin-top: 2.2rem; }
.nh-progress-empty { padding: 1.2rem 1.4rem; border-radius: 14px; background: var(--vp-c-bg-soft); border: 1px solid var(--nh-rule); }
.nh-progress-lead { font-family: var(--nh-font-sign); font-size: 1.3rem; font-weight: 700; margin-top: 0; }
.nh-progress-note { color: var(--vp-c-text-2); font-size: 0.92rem; }

.nh-progress-overview { display: flex; flex-wrap: wrap; align-items: center; gap: 1.5rem 2rem; margin-top: 1.5rem; }
.nh-ring {
  --p: 0;
  width: 9.5rem;
  aspect-ratio: 1;
  border-radius: 50%;
  display: grid;
  place-content: center;
  text-align: center;
  background:
    radial-gradient(closest-side, var(--vp-c-bg) 78%, transparent 79%),
    conic-gradient(var(--nh-brand) calc(var(--p) * 1%), var(--nh-rule) 0);
}
.nh-ring strong { font-family: var(--nh-font-sign); font-size: 2rem; line-height: 1; }
.nh-ring small { color: var(--vp-c-text-2); }
.nh-tiles { flex: 1; display: grid; grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr)); gap: 0.7rem; min-width: 16rem; }
.nh-tile { padding: 0.7rem 0.9rem; border-radius: 12px; background: var(--vp-c-bg-soft); border: 1px solid var(--nh-rule); display: flex; flex-direction: column; }
.nh-tile strong { font-family: var(--nh-font-sign); font-size: 1.35rem; }
.nh-tile span { color: var(--vp-c-text-2); font-size: 0.88rem; line-height: 1.35; }

.nh-cal-scroll { overflow-x: auto; padding-bottom: 0.3rem; }
.nh-cal-months, .nh-cal-grid { display: grid; grid-template-columns: repeat(26, 0.9rem); gap: 3px; }
.nh-cal-months { margin-left: 2.2rem; font-size: 0.72rem; color: var(--vp-c-text-2); white-space: nowrap; }
.nh-cal-body { display: flex; gap: 0.35rem; }
.nh-cal-weekdays { display: grid; grid-template-rows: repeat(7, 0.9rem); gap: 3px; width: 1.85rem; font-size: 0.68rem; color: var(--vp-c-text-2); line-height: 0.9rem; }
.nh-cal-grid { grid-template-rows: repeat(7, 0.9rem); grid-auto-flow: column; }
.nh-cal-day { width: 0.9rem; height: 0.9rem; border-radius: 3px; background: var(--nh-rule); display: inline-block; }
.nh-cal-day.is-1 { background: color-mix(in srgb, var(--nh-green) 30%, transparent); }
.nh-cal-day.is-2 { background: color-mix(in srgb, var(--nh-green) 55%, transparent); }
.nh-cal-day.is-3 { background: color-mix(in srgb, var(--nh-green) 78%, transparent); }
.nh-cal-day.is-4 { background: var(--nh-green); }
.nh-cal-day.is-future { opacity: 0.35; }
.nh-cal-day.is-today { outline: 2px solid var(--nh-brand); outline-offset: 1px; }
.nh-cal-legend { display: flex; align-items: center; gap: 3px; font-size: 0.75rem; color: var(--vp-c-text-2); margin-top: 0.4rem; }
.nh-cal-legend span:first-child { margin-right: 0.3rem; }
.nh-cal-legend span:last-child { margin-left: 0.3rem; }

.nh-stages { display: grid; gap: 0.9rem; }
.nh-stage { padding: 0.9rem 1.1rem; border-radius: 14px; border: 1px solid var(--nh-rule); background: var(--vp-c-bg-soft); }
.nh-stage.is-active { border-color: var(--nh-brand); box-shadow: 0 0 0 1px var(--nh-brand); }
.nh-stage.is-future { opacity: 0.75; }
.nh-stage-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem; }
.nh-stage-head small { color: var(--vp-c-text-2); }
.nh-stage-head h3 { margin: 0.1rem 0 0; font-family: var(--nh-font-sign); }
.nh-stage-head b { font-family: var(--nh-font-sign); font-size: 1.2rem; }
.nh-stage.is-complete .nh-stage-head b { color: var(--nh-green); }
.nh-stage-bar { display: block; height: 6px; border-radius: 3px; background: var(--nh-rule); margin: 0.6rem 0 0.4rem; overflow: hidden; }
.nh-stage-bar span { display: block; height: 100%; background: var(--nh-brand); }
.nh-stage.is-complete .nh-stage-bar span { background: var(--nh-green); }
.nh-stage-rows { list-style: none; padding: 0 !important; margin: 0; }
.nh-stage-rows li { display: flex; justify-content: space-between; gap: 1rem; padding: 0.25rem 0; margin: 0 !important; border-top: 1px dashed var(--nh-rule); font-size: 0.94rem; }
.nh-stage-rows li:first-child { border-top: none; }
.nh-stage-rows li.is-complete > a { color: var(--vp-c-text-2); }
.nh-stage-done { color: var(--nh-green); white-space: nowrap; }
.nh-stage-count { color: var(--vp-c-text-2); white-space: nowrap; }
.nh-stage-go { font-weight: 600; white-space: nowrap; }

.nh-recent { list-style: none; padding: 0 !important; }
.nh-recent li { display: flex; justify-content: space-between; gap: 1rem; padding: 0.3rem 0; margin: 0 !important; border-bottom: 1px solid var(--nh-rule); }
.nh-recent li span { color: var(--vp-c-text-2); white-space: nowrap; }
</style>
