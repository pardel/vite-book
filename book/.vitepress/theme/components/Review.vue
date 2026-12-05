<script setup lang="ts">
// A patch review: click the line that is wrong. Authoring, in Markdown:
//
//   <Review id="r-1" flaw="7">
//
//   ```html:line-numbers
//   ...PORTER's patch...
//   ```
//
//   <div class="verdict">
//
//   Why line 7 is wrong, and how to fix it.
//
//   </div>
//   </Review>
//
// `flaw` takes line numbers and ranges: "7", "7-8" or "7,12".
import { computed, onMounted, ref, watch } from 'vue'
import { isDone, progress, setDone } from '../progress'

const props = defineProps<{ id: string; flaw: string; nudge?: string }>()

const root = ref<HTMLElement>()
const misses = ref(0)
const message = ref('')
const solved = computed(() => isDone(props.id))

const flawed = computed(() => {
  const lines = new Set<number>()
  for (const part of props.flaw.split(',')) {
    const [from, to = from] = part.split('-').map((n) => Number.parseInt(n, 10))
    for (let n = from; n <= to; n++) lines.add(n)
  }
  return lines
})

let lineNodes: HTMLElement[] = []

function paint() {
  lineNodes.forEach((node, i) => {
    const n = i + 1
    node.classList.toggle('is-flaw', solved.value && flawed.value.has(n))
    node.tabIndex = solved.value ? -1 : 0
    if (solved.value) node.classList.remove('is-miss')
  })
}

function pick(n: number, node: HTMLElement) {
  if (solved.value) return
  if (flawed.value.has(n)) {
    message.value = ''
    setDone(props.id, true)
    return
  }
  misses.value++
  node.classList.add('is-miss')
  const blank = node.textContent?.trim() === ''
  message.value = blank
    ? 'That line is empty. Look at the lines that tell Vite or the browser to do something.'
    : `Line ${n} is fine. ${props.nudge ?? 'Ask what each line does in the dev server, and what it does in the build.'}`
}

onMounted(() => {
  const code = root.value?.querySelector('pre code')
  if (!code) return
  lineNodes = [...code.querySelectorAll<HTMLElement>(':scope > .line')]
  // Shiki leaves an empty last line after a trailing newline.
  if (lineNodes.length && lineNodes.at(-1)!.textContent === '') lineNodes.pop()
  lineNodes.forEach((node, i) => {
    node.classList.add('nh-line')
    node.setAttribute('role', 'button')
    node.setAttribute('aria-label', `Line ${i + 1}`)
    node.addEventListener('click', () => pick(i + 1, node))
    node.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        pick(i + 1, node)
      }
    })
  })
  paint()
})

watch(solved, (done) => {
  if (!done) {
    misses.value = 0
    message.value = ''
    lineNodes.forEach((node) => node.classList.remove('is-miss'))
  }
  paint()
})
watch(() => progress.done[props.id], paint)
</script>

<template>
  <div ref="root" class="nh-review" :class="{ 'is-solved': solved }">
    <p class="nh-review-label">
      <span>Patch review</span>
      <span class="nh-review-instruction">{{ solved ? 'Reviewed' : 'Click the line that is wrong' }}</span>
    </p>
    <slot />
    <div v-if="message && !solved" class="nh-feedback is-wrong" role="status">
      {{ message }}
      <button v-if="misses >= 3" type="button" class="nh-linkish" @click="setDone(id, true)">Show me the line</button>
    </div>
  </div>
</template>
