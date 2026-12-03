<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { Icon } from '@iconify/vue'
import MockDataBanner from '@/components/layout/MockDataBanner.vue'
import ConditionSummary from '@/components/ui/ConditionSummary.vue'
import DiffSummary from '@/components/decision/DiffSummary.vue'
import ProsCons from '@/components/decision/ProsCons.vue'
import ClaimSimulator from '@/components/decision/ClaimSimulator.vue'
import { useCategoryData } from '@/composables/useCategoryData'
import { api } from '@/services/api'
import { money } from '@/logic/format'
import { REPORT_PRICE } from '@/config'

const route = useRoute()
const categoryId = computed(() => route.params.category)
const { category, planById, conditions, hasConditions, unlocked, periodLabel, loading } = useCategoryData(categoryId)

const ids = computed(() => String(route.query.plans || '').split(',').filter(Boolean).slice(0, 4))
const chosen = computed(() => ids.value.map((id) => planById.value[id]).filter(Boolean))

const scenarios = ref([])
watch(categoryId, async (id) => (scenarios.value = await api.getScenarios(id)), { immediate: true })
</script>

<template>
  <div class="pt-28 md:pt-36 pb-32 px-5 md:px-12 max-w-[1440px] mx-auto">
    <template v-if="category">
      <nav class="flex items-center gap-3 text-[10px] font-black tracking-[0.2em] text-neutral-400 mb-10" aria-label="麵包屑">
        <RouterLink :to="`/compare/${category.id}`" class="hover:text-neutral-900">{{ category.name }}比較</RouterLink><span class="opacity-40">&gt;</span>
        <span class="text-neutral-900">決策輔助</span>
      </nav>
      <header class="mb-10">
        <span v-reveal class="utility-label text-neutral-500">決策輔助</span>
        <h1 v-reveal="100" class="text-5xl md:text-7xl font-black tracking-tighter mt-4 leading-[0.95]">
          幫您做出<br /><span class="italic font-light text-neutral-500">最後的決定</span>
        </h1>
      </header>

      <div v-if="!loading && chosen.length < 2" class="p-10 rounded-[28px] bg-[#fdfaf7] border border-neutral-200 text-center">
        <p class="text-lg font-bold mb-6">請先在比較頁勾選 2–4 個方案</p>
        <RouterLink :to="`/compare/${category.id}`" class="btn-luxury">返回比較頁</RouterLink>
      </div>

      <div v-else-if="!loading" class="space-y-8">
        <div class="space-y-4">
          <MockDataBanner />
          <ConditionSummary v-if="hasConditions" :category="category" :conditions="conditions" />
        </div>

        <!-- 選定方案 -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div v-for="p in chosen" :key="p.id" class="p-5 md:p-6 rounded-2xl bg-[#2a2a2a] text-[#f5ede6]">
            <span class="text-[10px] tracking-[0.2em] opacity-60">{{ p.company.name }}</span>
            <div class="font-black text-lg md:text-xl tracking-tight mt-1">{{ p.name }}</div>
            <div class="mt-3 text-2xl font-black">{{ money(p.premium.amount) }}<span class="text-xs font-normal opacity-60"> / {{ periodLabel }}</span></div>
          </div>
        </div>

        <DiffSummary :plans="chosen" :category="category" />
        <ProsCons :plans="chosen" :category="category" :unlocked="unlocked" />
        <ClaimSimulator :plans="chosen" :category="category" :scenarios="scenarios" :unlocked="unlocked" />

        <div v-if="!unlocked" class="p-8 md:p-12 rounded-[32px] bg-[#ede4dc] flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h3 class="text-2xl md:text-3xl font-black tracking-tight mb-2">想看完整分析？</h3>
            <p class="text-neutral-600">完整優缺點、全部情境試算、完整理賠條件與除外條款，NT${{ REPORT_PRICE }} 一次付費，無其他費用。</p>
          </div>
          <RouterLink :to="{ path: `/checkout/${category.id}`, query: { from: route.fullPath, plans: ids.join(',') } }" class="btn-luxury !py-4 shrink-0">
            解鎖完整報告 <Icon icon="lucide:arrow-right" />
          </RouterLink>
        </div>
      </div>
    </template>
  </div>
</template>
