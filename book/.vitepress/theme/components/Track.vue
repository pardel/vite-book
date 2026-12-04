<script setup lang="ts">
// An exercise in the repository, with a tick for when its check passes.
//   <Track ex="1.2" />
import { computed } from 'vue'
import manifest from '../../../../signal/manifest.json'
import { isDone, setDone } from '../progress'

const props = defineProps<{ ex: string }>()

const exercise = computed(() =>
  manifest.chapters.flatMap((c) => c.exercises ?? []).find((e) => e.id === props.ex),
)
const id = computed(() => `ex-${props.ex}`)
const done = computed(() => isDone(id.value))
</script>

<template>
  <label v-if="exercise" class="lk-track" :class="{ 'is-done': done }">
    <input type="checkbox" :checked="done" @change="setDone(id, ($event.target as HTMLInputElement).checked)" />
    <span class="lk-track-lamp" aria-hidden="true" />
    <span class="lk-track-text">
      <strong>{{ exercise.id }} {{ exercise.title }}</strong>
      <span class="lk-track-file"><code>{{ exercise.dir }}/{{ exercise.edit[0] }}</code></span>
      <span class="lk-track-run"><code>npm run check {{ exercise.id }}</code> &middot; tick when it is green</span>
    </span>
  </label>
  <p v-else class="lk-feedback is-wrong">Unknown exercise {{ ex }}</p>
</template>
