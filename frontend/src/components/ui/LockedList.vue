<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { Icon } from '@iconify/vue'
import RichText from './RichText.vue'

// 付費內容清單：未解鎖時只顯示前 freeCount 項，其餘模糊並顯示解鎖連結（design D7）
const props = defineProps({
  items: { type: Array, required: true },
  unlocked: Boolean,
  freeCount: { type: Number, default: 1 },
  categoryId: { type: String, required: true },
  icon: { type: String, default: '' },
})
const route = useRoute()
const visible = computed(() => (props.unlocked ? props.items : props.items.slice(0, props.freeCount)))
const hidden = computed(() => (props.unlocked ? [] : props.items.slice(props.freeCount)))
</script>

<template>
  <div>
    <ul class="space-y-2">
      <li v-for="(t, i) in visible" :key="i" class="flex gap-2 leading-relaxed">
        <Icon v-if="icon" :icon="icon" class="shrink-0 mt-1 text-neutral-400" />
        <span><RichText :text="t" /></span>
      </li>
    </ul>
    <div v-if="hidden.length" class="relative mt-2">
      <ul class="space-y-2 locked-blur" aria-hidden="true">
        <li v-for="i in hidden.length" :key="i" class="leading-relaxed">████████ ██████ ████████████</li>
      </ul>
      <RouterLink
        :to="{ path: `/checkout/${categoryId}`, query: { from: route.fullPath } }"
        class="absolute inset-0 flex items-center justify-center gap-2 text-[11px] font-black tracking-widest"
      >
        <span class="inline-flex items-center gap-1.5 bg-[#2a2a2a] text-[#f5ede6] px-3 py-1.5 rounded-full"><Icon icon="lucide:lock" />還有 {{ hidden.length }} 項・解鎖完整報告</span>
      </RouterLink>
    </div>
  </div>
</template>
