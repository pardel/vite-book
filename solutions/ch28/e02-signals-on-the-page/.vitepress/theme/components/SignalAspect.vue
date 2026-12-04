<!--
  One signal aspect, drawn as a lamp and its name:

    <SignalAspect aspect="caution" />

  renders

    <p class="aspect aspect-caution"><span class="lamp"></span> Caution: one yellow</p>

  aspect is "danger" (one red), "caution" (one yellow) or "clear" (one green).
  The lamp is coloured with CSS, so that it shows in print too.
-->
<script setup lang="ts">
const props = defineProps<{ aspect: 'danger' | 'caution' | 'clear' }>()

const NAMES = {
  danger: 'Danger: one red',
  caution: 'Caution: one yellow',
  clear: 'Clear: one green',
}
</script>

<template>
  <p :class="['aspect', `aspect-${props.aspect}`]"><span class="lamp"></span> {{ NAMES[props.aspect] }}</p>
</template>

<style scoped>
.aspect {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  font-weight: 700;
}
.lamp {
  width: 1.4rem;
  height: 1.4rem;
  border-radius: 50%;
  border: 3px solid #222;
  print-color-adjust: exact;
}
.aspect-danger .lamp {
  background: #d22;
}
.aspect-caution .lamp {
  background: #f2c400;
}
.aspect-clear .lamp {
  background: #2a2;
}
</style>
