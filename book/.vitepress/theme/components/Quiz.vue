<script setup lang="ts">
// A checkpoint question. Authoring, in Markdown:
//
//   <Quiz id="q-1-1">
//
//   The question, as ordinary Markdown.
//
//   - [ ] A wrong answer
//     - Why it is wrong.
//   - [x] The right answer
//     - Why it is right.
//
//   </Quiz>
import { computed, onMounted, ref, watch } from 'vue'
import { isDone, progress, setDone } from '../progress'

const props = defineProps<{ id: string }>()

interface Option {
  html: string
  correct: boolean
  why: string
}

const body = ref<HTMLElement>()
const options = ref<Option[]>([])
const wrong = ref<Set<number>>(new Set())
const last = ref<number | null>(null)
const solved = computed(() => isDone(props.id))

onMounted(() => {
  const list = body.value?.querySelector(':scope > ul')
  if (!list) return
  options.value = [...list.children].map((li) => {
    const item = li.cloneNode(true) as HTMLElement
    const nested = item.querySelector('ul')
    const why = nested?.querySelector('li')?.innerHTML ?? ''
    nested?.remove()
    // VitePress renders `- [x]` as a disabled checkbox and a label. Plain
    // Markdown renderers leave the `[x]` as text, so accept both.
    const box = item.querySelector<HTMLInputElement>('input[type="checkbox"]')
    const label = item.querySelector('label') ?? item.querySelector(':scope > p') ?? item
    let html = label.innerHTML.trim()
    let correct = box ? box.checked : false
    if (!box) {
      correct = /^\[x\]/i.test(html)
      html = html.replace(/^\[[ x]\]\s*/i, '')
    }
    return { html, correct, why }
  })
  list.classList.add('nh-quiz-source')
})

function choose(index: number) {
  if (solved.value) return
  last.value = index
  if (options.value[index].correct) setDone(props.id, true)
  else wrong.value = new Set([...wrong.value, index])
}

// Progress can be reset from another page; forget wrong picks too.
watch(
  () => progress.done[props.id],
  (done) => {
    if (!done) {
      wrong.value = new Set()
      last.value = null
    }
  },
)

const feedback = computed(() => {
  if (solved.value) {
    const right = options.value.find((o) => o.correct)
    return right ? { kind: 'right', html: right.why } : null
  }
  if (last.value === null) return null
  return { kind: 'wrong', html: options.value[last.value]?.why ?? '' }
})
</script>

<template>
  <div class="nh-quiz" :class="{ 'is-solved': solved }">
    <p class="nh-quiz-label">Checkpoint</p>
    <div ref="body" class="nh-quiz-body"><slot /></div>
    <div v-if="options.length" class="nh-quiz-options">
      <button
        v-for="(option, i) in options"
        :key="i"
        type="button"
        class="nh-quiz-option"
        :class="{ 'is-right': solved && option.correct, 'is-wrong': wrong.has(i) && !solved }"
        :disabled="solved"
        @click="choose(i)"
        v-html="option.html"
      />
    </div>
    <div v-if="feedback" class="nh-feedback" :class="`is-${feedback.kind}`" role="status">
      <strong>{{ feedback.kind === 'right' ? 'Correct.' : 'Not quite.' }}</strong>
      <span v-html="' ' + feedback.html" />
    </div>
  </div>
</template>
