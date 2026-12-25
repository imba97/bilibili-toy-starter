<script setup lang="ts">
import { ref } from 'vue'
import { share, toy } from 'bilibili-toy'
import { createCheckinCard } from '@/composables/checkinCard'

const props = defineProps<{ total: number, date: string }>()
const busy = ref(false)
const preview = ref('')
const error = ref('')

async function shareResult() {
  if (busy.value) return
  if (preview.value) {
    preview.value = ''
    error.value = ''
    return
  }
  busy.value = true
  error.value = ''
  try {
    const image = createCheckinCard(props.total, props.date)
    if (!toy.mockEnabled()) {
      try {
        // 直接在点击事件里唤起 App 分享面板，避免异步探测丢失用户手势。
        await share.picture({ base64Data: image })
        return
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return
        if (!(err && typeof err === 'object' && 'type' in err && err.type === 'unsupported')) {
          error.value = '无法打开分享面板，可以保存图片后分享。'
        }
      }
    }
    preview.value = image
  } catch {
    error.value = '生成图片失败，请重试。'
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="w-full flex flex-col items-center gap-2">
    <button
      type="button"
      class="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium text-pink-600 bg-pink-50 hover:bg-pink-100 disabled:opacity-60"
      :disabled="busy"
      @click="shareResult"
    >
      <span aria-hidden="true" :class="preview ? 'i-carbon:chevron-up' : 'i-carbon:share'" />
      {{ preview ? '收起图片' : '分享签到成绩' }}
    </button>
    <p v-if="error" role="status" class="text-xs text-gray-600">{{ error }}</p>
    <template v-if="preview">
      <img :src="preview" :alt="`${date} 累计签到 ${total} 天`" class="w-full rounded-xl" />
      <a :href="preview" :download="`checkin-${date}.png`" class="text-sm text-pink-600 underline">
        保存图片
      </a>
    </template>
  </div>
</template>
