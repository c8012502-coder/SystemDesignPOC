<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Icon } from '@iconify/vue'
import { useCatalogStore } from '@/stores/catalog'
import { categories } from '@/services/mock/categories'
import { searchTerms } from '@/logic/text'

const route = useRoute()
const router = useRouter()
const catalog = useCatalogStore()
catalog.loadAll()

const keyword = ref(String(route.query.q || ''))
const cat = ref('all')
const results = computed(() => searchTerms(catalog.terms, keyword.value, cat.value))
watch(keyword, (q) => router.replace({ query: q ? { q } : {} }))
</script>

<template>
  <div class="pt-28 md:pt-36 pb-32 px-5 md:px-12 max-w-6xl mx-auto">
    <span v-reveal class="utility-label text-neutral-500">保險知識庫</span>
    <h1 v-reveal="100" class="text-5xl md:text-7xl font-black tracking-tighter mt-4 mb-6">
      看不懂的術語<br /><span class="italic font-light text-neutral-500">用白話說給你聽</span>
    </h1>
    <p v-reveal="200" class="text-lg text-neutral-500 font-light max-w-2xl mb-12">每個術語都附上實際案例。比較頁、推薦頁裡有虛線底線的字也可以直接點開查看。</p>

    <div class="flex flex-col md:flex-row gap-4 mb-10">
      <div class="relative flex-1">
        <Icon icon="lucide:search" class="absolute left-5 top-1/2 -translate-y-1/2 text-neutral-400" />
        <input v-model="keyword" type="search" placeholder="搜尋術語，例如：自負額、求償" aria-label="搜尋術語" class="input-field !pl-12" />
      </div>
      <div class="flex gap-2 flex-wrap">
        <button class="finfo-filter-pill" :class="{ active: cat === 'all' }" @click="cat = 'all'">全部</button>
        <button v-for="c in categories" :key="c.id" class="finfo-filter-pill" :class="{ active: cat === c.id }" @click="cat = c.id">{{ c.name }}</button>
      </div>
    </div>

    <p class="text-sm text-neutral-500 mb-6" aria-live="polite">共 {{ results.length }} 個術語</p>

    <div v-if="results.length" class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <button v-for="t in results" :key="t.id" class="text-left p-7 md:p-8 rounded-[24px] bg-[#fdfaf7] border border-neutral-200 hover:border-[#2a2a2a] hover:-translate-y-1 transition-all duration-500 group" @click="catalog.openTerm(t.id)">
        <div class="flex justify-between items-start gap-4 mb-3">
          <h2 class="text-2xl font-black tracking-tight">{{ t.name }}</h2>
          <Icon icon="lucide:arrow-up-right" class="text-xl opacity-40 group-hover:opacity-100 transition-opacity shrink-0" />
        </div>
        <p class="text-sm leading-relaxed mb-4">{{ t.short }}</p>
        <p class="text-xs text-neutral-500 leading-relaxed line-clamp-2"><span class="font-bold">案例：</span>{{ t.example }}</p>
        <div class="flex flex-wrap gap-2 mt-5">
          <span v-for="cid in t.categoryIds.length ? t.categoryIds : ['all']" :key="cid" class="text-[10px] px-2.5 py-1 rounded-full bg-[#ede4dc]">{{ cid === 'all' ? '通用' : categories.find((c) => c.id === cid)?.name }}</span>
        </div>
      </button>
    </div>
    <div v-else class="p-12 rounded-[28px] bg-[#fdfaf7] border border-neutral-200 text-center">
      <Icon icon="lucide:search-x" class="text-4xl mx-auto mb-4 text-neutral-400" />
      <p class="font-bold mb-2">找不到相關術語</p>
      <p class="text-sm text-neutral-500">試試其他關鍵字，或點右下角的 AI 助手直接提問。</p>
    </div>
  </div>
</template>
