<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Icon } from '@iconify/vue'
import { api } from '@/services/api'
import { useAuthStore } from '@/stores/auth'
import { useLibraryStore } from '@/stores/library'
import { useEntitlementsStore } from '@/stores/entitlements'
import { useConditionsStore } from '@/stores/conditions'
import { useCompareStore } from '@/stores/compare'
import { categories, PERIOD_LABEL } from '@/services/mock/categories'
import { dateTW, dateTimeTW, money } from '@/logic/format'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const lib = useLibraryStore()
const ent = useEntitlementsStore()
const condStore = useConditionsStore()
const compareStore = useCompareStore()

const TABS = [
  { id: 'comparisons', label: '已存比較', icon: 'lucide:bookmark' },
  { id: 'favorites', label: '收藏方案', icon: 'mdi:heart-outline' },
  { id: 'reports', label: '我的報告', icon: 'lucide:file-text' },
]
const tab = ref(TABS.some((t) => t.id === route.query.tab) ? route.query.tab : 'comparisons')
watch(tab, (t) => router.replace({ query: { tab: t } }))

const catOf = (id) => categories.find((c) => c.id === id)

// 收藏方案需要方案資料
const allPlans = ref({})
onMounted(async () => {
  ent.refresh()
  const lists = await Promise.all(categories.map((c) => api.getPlans(c.id, condStore.get(c.id)?.basics || null)))
  allPlans.value = Object.fromEntries(lists.flat().map((p) => [p.id, p]))
})
const favoritePlans = computed(() => lib.favorites.map((f) => allPlans.value[f.planId]).filter(Boolean))
const orders = computed(() => [...ent.orders].reverse())

function openComparison(c) {
  if (c.conditions) condStore.set(c.categoryId, c.conditions)
  compareStore.restore(c.categoryId, c.state)
  router.push(`/compare/${c.categoryId}`)
}

function removeComparison(c) {
  if (window.confirm(`確定要刪除「${c.name}」嗎？`)) lib.removeComparison(c.id)
}

function logout() {
  auth.logout()
  router.push('/')
}
</script>

<template>
  <div class="pt-28 md:pt-36 pb-32 px-5 md:px-12 max-w-6xl mx-auto">
    <header class="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
      <div>
        <span class="utility-label text-neutral-500">會員中心</span>
        <h1 class="text-5xl md:text-6xl font-black tracking-tighter mt-4">您好，{{ auth.displayName }}</h1>
        <p class="text-sm text-neutral-500 mt-2">{{ auth.user?.email }}</p>
      </div>
      <button class="btn-outline w-fit" @click="logout"><Icon icon="lucide:log-out" />登出</button>
    </header>

    <div class="flex gap-2 mb-10 overflow-x-auto" role="tablist">
      <button v-for="t in TABS" :key="t.id" role="tab" :aria-selected="tab === t.id" class="finfo-filter-pill inline-flex items-center gap-2 shrink-0" :class="{ active: tab === t.id }" @click="tab = t.id">
        <Icon :icon="t.icon" />{{ t.label }}
        <span class="opacity-60">{{ t.id === 'comparisons' ? lib.comparisons.length : t.id === 'favorites' ? lib.favorites.length : ent.orders.length }}</span>
      </button>
    </div>

    <!-- 已存比較 -->
    <section v-if="tab === 'comparisons'">
      <div v-if="!lib.comparisons.length" class="empty-state p-12 rounded-[28px] bg-[#fdfaf7] border border-neutral-200 text-center">
        <Icon icon="lucide:bookmark" class="text-4xl mx-auto mb-4 text-neutral-400" />
        <p class="font-bold mb-2">尚未儲存任何比較結果</p>
        <p class="text-sm text-neutral-500 mb-8">在比較頁按「儲存比較結果」，就能隨時回來查看。</p>
        <RouterLink to="/select" class="btn-luxury">開始比價</RouterLink>
      </div>
      <ul v-else class="space-y-4">
        <li v-for="c in lib.comparisons" :key="c.id" class="p-6 rounded-2xl bg-[#fdfaf7] border border-neutral-200 flex flex-col md:flex-row md:items-center gap-4 justify-between">
          <button class="text-left flex items-center gap-5 flex-1" @click="openComparison(c)">
            <Icon :icon="catOf(c.categoryId)?.icon" class="text-3xl shrink-0" />
            <div>
              <div class="font-black text-lg">{{ c.name }}</div>
              <div class="text-xs text-neutral-500 mt-1">{{ catOf(c.categoryId)?.name }}・勾選 {{ c.state.selected.length }} 個方案・儲存於 {{ dateTimeTW(c.savedAt) }}</div>
            </div>
          </button>
          <div class="flex gap-2">
            <button class="btn-luxury !py-2.5" @click="openComparison(c)">開啟</button>
            <button class="btn-outline !py-2.5" :aria-label="`刪除 ${c.name}`" @click="removeComparison(c)"><Icon icon="lucide:trash-2" /></button>
          </div>
        </li>
      </ul>
    </section>

    <!-- 收藏方案 -->
    <section v-else-if="tab === 'favorites'">
      <div v-if="!lib.favorites.length" class="p-12 rounded-[28px] bg-[#fdfaf7] border border-neutral-200 text-center">
        <Icon icon="mdi:heart-outline" class="text-4xl mx-auto mb-4 text-neutral-400" />
        <p class="font-bold mb-2">尚未收藏任何方案</p>
        <p class="text-sm text-neutral-500 mb-8">在比較表或推薦卡片點愛心即可收藏。</p>
        <RouterLink to="/select" class="btn-luxury">開始比價</RouterLink>
      </div>
      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div v-for="p in favoritePlans" :key="p.id" class="p-6 rounded-2xl bg-[#fdfaf7] border border-neutral-200 flex flex-col">
          <div class="flex justify-between items-start mb-4">
            <span class="utility-label text-neutral-400 !tracking-[0.2em]">{{ catOf(p.categoryId).name }}・{{ p.company.name }}</span>
            <button class="text-rose-600" aria-label="取消收藏" @click="lib.toggleFavorite(p.id, p.categoryId)"><Icon icon="mdi:heart" class="text-xl" /></button>
          </div>
          <h3 class="text-xl font-black tracking-tight mb-1">{{ p.name }}</h3>
          <p class="text-xs text-neutral-500 mb-6">{{ p.subtitle }}</p>
          <div class="mt-auto flex items-end justify-between">
            <div class="text-2xl font-black">{{ money(p.premium.amount) }}<span class="text-xs font-normal text-neutral-500"> / {{ PERIOD_LABEL[catOf(p.categoryId).premiumPeriod] }}</span></div>
            <RouterLink :to="{ path: `/compare/${p.categoryId}`, query: { select: p.id } }" class="text-xs font-bold underline underline-offset-4">比較</RouterLink>
          </div>
        </div>
      </div>
    </section>

    <!-- 我的報告 -->
    <section v-else>
      <div v-if="!orders.length" class="p-12 rounded-[28px] bg-[#fdfaf7] border border-neutral-200 text-center">
        <Icon icon="lucide:file-text" class="text-4xl mx-auto mb-4 text-neutral-400" />
        <p class="font-bold mb-2">尚未購買任何報告</p>
        <p class="text-sm text-neutral-500 mb-8">免費比較就能完成大部分決定；需要完整條款與試算時再購買即可。</p>
        <RouterLink to="/select" class="btn-luxury">開始比價</RouterLink>
      </div>
      <ul v-else class="space-y-4">
        <li v-for="o in orders" :key="o.id">
          <RouterLink :to="`/reports/${o.id}`" class="p-6 rounded-2xl bg-[#fdfaf7] border border-neutral-200 flex items-center gap-5 hover:border-[#2a2a2a] transition-colors">
            <Icon :icon="catOf(o.categoryId)?.icon" class="text-3xl shrink-0" />
            <div class="flex-1">
              <div class="font-black text-lg">{{ catOf(o.categoryId)?.name }}完整比較報告</div>
              <div class="text-xs text-neutral-500 mt-1">購買日期 {{ dateTW(o.paidAt) }}・訂單 {{ o.id }}・NT${{ o.amount }}</div>
            </div>
            <Icon icon="lucide:chevron-right" class="text-xl" />
          </RouterLink>
        </li>
      </ul>
    </section>
  </div>
</template>
