<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { Icon } from '@iconify/vue'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const auth = useAuthStore()
const open = ref(false)

const links = [
  { id: 'compare', label: '保險比價', to: '/compare' },
  { id: 'select', label: '保險選擇', to: '/select' },
  { id: 'glossary', label: '保險知識庫', to: '/glossary' },
  { id: 'member', label: '會員中心', to: '/member' },
]
const active = computed(() => route.meta.nav)

watch(() => route.fullPath, () => (open.value = false))
</script>

<template>
  <nav class="fixed top-0 left-0 w-full h-[72px] md:h-[80px] z-50 iw-bar iw-themed backdrop-blur-xl border-b flex items-center px-5 md:px-12 justify-between">
    <RouterLink to="/" class="text-lg md:text-xl font-black tracking-tighter uppercase" >
      NTNU INSUREWISE
    </RouterLink>

    <div class="hidden lg:flex items-center gap-12">
      <RouterLink
        v-for="l in links"
        :key="l.id"
        :to="l.to"
        class="text-[11px] font-[900] tracking-[0.35em] uppercase hover:text-neutral-500 transition-colors duration-500 pb-1 border-b-2"
        :class="active === l.id ? 'iw-accent-border' : 'border-transparent'"
        :aria-current="active === l.id ? 'page' : undefined"
      >
        {{ l.label }}
      </RouterLink>
    </div>

    <div class="flex items-center gap-3">
      <RouterLink v-if="auth.user" to="/member" class="hidden md:inline-flex items-center gap-2 text-xs font-bold tracking-widest">
        <Icon icon="lucide:user-round" class="text-base" />{{ auth.displayName }}
      </RouterLink>
      <RouterLink v-else to="/login" class="hidden md:inline text-xs font-bold tracking-widest hover:text-neutral-500">登入</RouterLink>
      <RouterLink to="/select" class="btn-luxury !px-5 md:!px-8">開始比價</RouterLink>
      <button class="lg:hidden w-10 h-10 grid place-items-center rounded-full border iw-line" :aria-expanded="open" aria-label="開啟選單" @click="open = !open">
        <Icon :icon="open ? 'lucide:x' : 'lucide:menu'" class="text-xl" />
      </button>
    </div>

    <Transition
      enter-active-class="transition duration-300"
      enter-from-class="opacity-0 -translate-y-2"
      leave-active-class="transition duration-200"
      leave-to-class="opacity-0 -translate-y-2"
    >
      <div v-if="open" class="lg:hidden absolute top-full left-0 w-full iw-surface iw-themed border-b shadow-xl px-5 py-6 flex flex-col gap-1">
        <RouterLink
          v-for="l in links"
          :key="l.id"
          :to="l.to"
          class="py-4 px-3 rounded-xl text-sm font-black tracking-[0.2em]"
          :class="active === l.id ? 'iw-accent-fill' : 'iw-hover'"
        >
          {{ l.label }}
        </RouterLink>
        <RouterLink v-if="!auth.user" to="/login" class="py-4 px-3 rounded-xl text-sm font-black tracking-[0.2em] iw-hover">登入／註冊</RouterLink>
        <div v-else class="py-4 px-3 text-sm text-neutral-500">已登入：{{ auth.displayName }}</div>
      </div>
    </Transition>
  </nav>
</template>
