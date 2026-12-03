<script setup>
import { onBeforeUnmount, onMounted } from 'vue'
import { Icon } from '@iconify/vue'
import { useCatalogStore } from '@/stores/catalog'

const catalog = useCatalogStore()
const onKey = (e) => e.key === 'Escape' && catalog.closeTerm()
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <Transition enter-active-class="transition duration-300" enter-from-class="opacity-0" leave-active-class="transition duration-200" leave-to-class="opacity-0">
    <div v-if="catalog.activeTerm" class="fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm flex items-end md:items-center justify-center p-0 md:p-6" @click.self="catalog.closeTerm()">
      <div class="bg-[#fdfaf7] w-full md:max-w-xl max-h-[85vh] overflow-y-auto rounded-t-[28px] md:rounded-[28px] p-7 md:p-10 shadow-2xl" role="dialog" aria-modal="true" :aria-label="catalog.activeTerm.name">
        <div class="flex justify-between items-start gap-6 mb-6">
          <div>
            <span class="utility-label text-neutral-400">保險術語白話解釋</span>
            <h3 class="text-3xl font-black tracking-tighter mt-2">{{ catalog.activeTerm.name }}</h3>
          </div>
          <button class="w-10 h-10 rounded-full border border-neutral-300 grid place-items-center shrink-0" aria-label="關閉" @click="catalog.closeTerm()">
            <Icon icon="lucide:x" />
          </button>
        </div>
        <p class="text-lg font-bold leading-relaxed mb-4">{{ catalog.activeTerm.short }}</p>
        <p class="text-sm text-neutral-600 leading-relaxed mb-6">{{ catalog.activeTerm.detail }}</p>
        <div class="bg-[#ede4dc] rounded-2xl p-5 mb-6">
          <div class="flex items-center gap-2 utility-label mb-3"><Icon icon="lucide:lightbulb" class="text-base" />實際案例</div>
          <p class="text-sm leading-relaxed">{{ catalog.activeTerm.example }}</p>
        </div>
        <div v-if="catalog.activeTerm.related.length">
          <span class="utility-label text-neutral-400">相關術語</span>
          <div class="flex flex-wrap gap-2 mt-3">
            <button v-for="r in catalog.activeTerm.related" :key="r" class="finfo-filter-pill" @click="catalog.openTerm(r)">
              {{ catalog.termById[r]?.name }}
            </button>
          </div>
        </div>
        <RouterLink to="/glossary" class="mt-8 inline-flex items-center gap-2 text-xs font-bold tracking-widest underline underline-offset-4" @click="catalog.closeTerm()">
          前往保險知識庫 <Icon icon="lucide:arrow-right" />
        </RouterLink>
      </div>
    </div>
  </Transition>
</template>
