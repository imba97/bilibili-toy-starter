<script setup lang="ts">
defineProps<{ level?: number }>()
</script>

<template>
  <span
    v-if="level != null"
    class="shrink-0 rounded bg-pink-50 px-1.5 py-0.5 text-xs font-bold leading-none text-pink-600"
    :aria-label="`B 站等级 ${level}`"
  >LV{{ level }}</span>
</template>
