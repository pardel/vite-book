<script setup lang="ts">
// The station sign at the top of every chapter. Set `chapter: 3` in a
// page's front matter and the sign is drawn from signal/manifest.json.
import { computed } from 'vue'
import { useData } from 'vitepress'
import manifest from '../../../../signal/manifest.json'

const { frontmatter } = useData()

const chapter = computed(() => manifest.chapters.find((c) => c.n === frontmatter.value.chapter))
const part = computed(() => manifest.parts.find((p) => p.n === chapter.value?.part))
const inPart = computed(() => manifest.chapters.filter((c) => c.part === chapter.value?.part))
</script>

<template>
  <header v-if="chapter && part" class="lk-sign" :data-part="part.n">
    <div class="lk-sign-board">
      <p class="lk-sign-eyebrow">Part {{ part.n }}: {{ part.title }}</p>
      <p class="lk-sign-name">{{ chapter.title }}</p>
    </div>
    <ol class="lk-sign-line" :aria-label="`Chapters in part ${part.n}`">
      <li v-for="c in inPart" :key="c.n" :class="{ 'is-here': c.n === chapter.n, 'is-past': c.n < chapter.n }">
        <span class="lk-sign-dot" />
        <span class="lk-sign-stop">{{ c.n }}</span>
      </li>
    </ol>
    <p class="lk-sign-foot">Stop {{ chapter.n }} of {{ manifest.chapters.length }}, about 40 minutes</p>
  </header>
</template>
