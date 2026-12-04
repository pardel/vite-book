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
import type { Departure } from './departures'

defineProps<{ departures: Departure[]; limit?: number }>()
</script>

<template>
  <p>Not drawn yet</p>
</template>
