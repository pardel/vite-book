<script setup lang="ts">
import DefaultTheme from 'vitepress/theme-without-fonts'
import { onMounted } from 'vue'
import ChapterSign from './components/ChapterSign.vue'
import { loadProgress } from './progress'
import { startBackgroundSync } from './sync'

onMounted(() => {
  loadProgress()
  startBackgroundSync()
})
</script>

<template>
  <DefaultTheme.Layout>
    <template #doc-before>
      <ChapterSign />
    </template>
  </DefaultTheme.Layout>
</template>
