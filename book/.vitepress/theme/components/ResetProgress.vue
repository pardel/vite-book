<script setup lang="ts">
import { ref } from 'vue'
import { resetProgress } from '../progress'

const asked = ref(false)
</script>

<template>
  <p class="nh-reset">
    <button v-if="!asked" type="button" class="nh-linkish" @click="asked = true">Reset my progress in this browser</button>
    <template v-else>
      Clear every tick, answer and review on this device?
      <button type="button" class="nh-button" @click="resetProgress(); asked = false">Yes, reset</button>
      <button type="button" class="nh-linkish" @click="asked = false">Keep it</button>
    </template>
  </p>
</template>
