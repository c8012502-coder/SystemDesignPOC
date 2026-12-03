<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Icon } from '@iconify/vue'
import { useAuthStore } from '@/stores/auth'
import { useLibraryStore } from '@/stores/library'

const props = defineProps({ planId: { type: String, required: true }, categoryId: { type: String, required: true }, dark: Boolean })
const auth = useAuthStore()
const lib = useLibraryStore()
const router = useRouter()
const route = useRoute()
const fav = computed(() => lib.isFavorite(props.planId))

function toggle() {
  if (!auth.user) {
    router.push({ name: 'login', query: { redirect: route.fullPath, reason: 'favorite' } })
    return
  }
  lib.toggleFavorite(props.planId, props.categoryId)
}
</script>

<template>
  <button
    type="button"
    class="w-10 h-10 rounded-full grid place-items-center border transition-all hover:scale-110"
    :class="dark ? 'border-white/30 bg-white/90 text-[#2a2a2a]' : 'border-neutral-300'"
    :aria-pressed="fav"
    :aria-label="fav ? '取消收藏' : '收藏方案'"
    :title="fav ? '取消收藏' : '收藏方案'"
    @click.stop="toggle"
  >
    <Icon :icon="fav ? 'mdi:heart' : 'mdi:heart-outline'" class="text-lg" :class="fav ? 'text-rose-600' : ''" />
  </button>
</template>
