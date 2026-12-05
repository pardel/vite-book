<!--
  The departure board, as a component.
  
    Props:
      departures  the trains, in any order
      limit       how many to show; 4 if not given
  
    It draws a <table class="board"> with a <tbody> holding one row per train,
    earliest first (times are "HH:MM"), at most `limit` of them:
  
      <tr><td>07:15</td><td>Brackenbridge Junction</td><td>2</td></tr>
  
    With no departures at all, it draws <p class="board-empty">No more trains today</p>
    and no table.
-->
<script setup lang="ts">
import { computed } from 'vue'
import type { Departure } from './departures'

const props = withDefaults(defineProps<{ departures: Departure[]; limit?: number }>(), { limit: 4 })

// Sorted copies: never sort the prop itself, which belongs to the parent.
const shown = computed(() => [...props.departures].sort((a, b) => a.time.localeCompare(b.time)).slice(0, props.limit))
</script>

<template>
  <p v-if="departures.length === 0" class="board-empty">No more trains today</p>
  <table v-else class="board">
    <tbody>
      <tr v-for="train in shown" :key="train.time">
        <td>{{ train.time }}</td>
        <td>{{ train.to }}</td>
        <td>{{ train.platform }}</td>
      </tr>
    </tbody>
  </table>
</template>
