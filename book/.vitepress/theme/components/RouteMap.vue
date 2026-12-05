<script setup lang="ts">
// The whole course as a railway map: one coloured line per part, one stop
// per chapter. Stops fill in as you finish the checkpoints, patch reviews
// and exercises on each page.
//   <RouteMap />           every part, with what each chapter teaches
//   <RouteMap compact />   just the lines and your progress
import { computed } from 'vue'
import { withBase } from 'vitepress'
import manifest from '../../../../signal/manifest.json'
import { data as pages } from '../items.data'
import { progress } from '../progress'

defineProps<{ compact?: boolean }>()

function stats(page: string) {
  const ids = pages[page]?.ids ?? []
  const done = ids.filter((id) => progress.done[id]).length
  return { written: page in pages, total: ids.length, done }
}

const parts = computed(() =>
  manifest.parts.map((part) => ({
    ...part,
    chapters: manifest.chapters
      .filter((c) => c.part === part.n)
      .map((c) => ({ ...c, ...stats(c.page) })),
  })),
)

const overall = computed(() => {
  const all = parts.value.flatMap((p) => p.chapters).filter((c) => c.written)
  const total = all.reduce((sum, c) => sum + c.total, 0)
  const done = all.reduce((sum, c) => sum + c.done, 0)
  return { total, done, percent: total ? Math.round((done / total) * 100) : 0 }
})

function state(c: { written: boolean; total: number; done: number }) {
  if (!c.written) return 'is-planned'
  if (c.total && c.done === c.total) return 'is-complete'
  if (c.done > 0) return 'is-started'
  return 'is-open'
}
</script>

<template>
  <div class="nh-route" :class="{ 'is-compact': compact }">
    <p class="nh-route-total">
      <strong>{{ overall.done }}</strong> of {{ overall.total }} checkpoints, reviews and exercises done
      <span class="nh-route-bar" aria-hidden="true"><span :style="{ width: overall.percent + '%' }" /></span>
    </p>
    <section v-for="part in parts" :key="part.n" class="nh-route-part" :data-part="part.n">
      <header class="nh-route-head">
        <span class="nh-route-badge">Part {{ part.n }}</span>
        <h3>{{ part.title }} <small>{{ part.subtitle }}</small></h3>
      </header>
      <p v-if="!compact" class="nh-route-summary">{{ part.summary }}</p>
      <ol class="nh-route-stops">
        <li v-for="c in part.chapters" :key="c.n" class="nh-route-stop" :class="[state(c), { 'is-audit': c.audit }]">
          <span class="nh-route-dot" aria-hidden="true" />
          <div class="nh-route-text">
            <a v-if="c.written" :href="withBase('/' + c.page)" class="nh-route-name">{{ c.n }}. {{ c.title }}</a>
            <span v-else class="nh-route-name">{{ c.n }}. {{ c.title }}</span>
            <span v-if="c.written && c.total" class="nh-route-count">{{ c.done }}/{{ c.total }}</span>
            <span v-if="!c.written" class="nh-route-soon">in the works</span>
            <template v-if="!compact">
              <span class="nh-route-learn">{{ c.learn }}</span>
              <span v-if="c.porter" class="nh-route-porter"><b>PORTER:</b> {{ c.porter }}</span>
            </template>
          </div>
        </li>
      </ol>
    </section>
  </div>
</template>
