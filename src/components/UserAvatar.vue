<script setup lang="ts">
import { ref } from 'vue'

defineProps<{ src?: string }>()
const failed = ref<string>()
</script>

<template>
  <span class="inline-flex shrink-0 overflow-hidden rounded-full bg-pink-50 text-pink-400" aria-hidden="true">
    <img
      v-if="src && src !== failed"
      :src="src"
      alt=""
      class="w-full h-full object-cover"
      referrerpolicy="no-referrer"
      @error="failed = src"
    />
    <span v-else class="i-carbon:user-avatar-filled w-full h-full" />
  </span>
</template>
