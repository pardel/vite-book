<script setup lang="ts">
import { ref } from 'vue'
import { resetProgress } from '../progress'

const asked = ref(false)
</script>

<template>
  <p class="lk-reset">
    <button v-if="!asked" type="button" class="lk-linkish" @click="asked = true">Reset my progress in this browser</button>
    <template v-else>
      Clear every tick, answer and review on this device?
      <button type="button" class="lk-button" @click="resetProgress(); asked = false">Yes, reset</button>
      <button type="button" class="lk-linkish" @click="asked = false">Keep it</button>
    </template>
  </p>
</template>
