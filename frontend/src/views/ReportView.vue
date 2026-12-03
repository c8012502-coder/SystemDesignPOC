<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { Icon } from '@iconify/vue'
import MockDataBanner from '@/components/layout/MockDataBanner.vue'
import ConditionSummary from '@/components/ui/ConditionSummary.vue'
import CompareTable from '@/components/compare/CompareTable.vue'
import DiffSummary from '@/components/decision/DiffSummary.vue'
import ProsCons from '@/components/decision/ProsCons.vue'
import { useCategoryData } from '@/composables/useCategoryData'
import { useAuthStore } from '@/stores/auth'
import { api } from '@/services/api'
import { simulateClaim } from '@/logic/claimSim'
import { dateTW, dateTimeTW, money } from '@/logic/format'

// 已購報告（member-library: View purchased report）：內容依購買當時的條件快照產生
const route = useRoute()
const auth = useAuthStore()
const order = ref(null)
const error = ref('')
const scenarios = ref([])

const categoryId = computed(() => order.value?.categoryId || 'car')
const snapshot = computed(() => (order.value ? order.value.conditionsSnapshot || { completed: true } : null))
const { category, plans, planById, periodLabel } = useCategoryData(categoryId, { conditionsOverride: snapshot })

onMounted(async () => {
  try {
    order.value = await api.getOrder(route.params.id, auth.user.id)
  } catch (e) {
    error.value = e.message
  }
})
watch(categoryId, async (id) => (scenarios.value = await api.getScenarios(id)), { immediate: true })

const reportPlans = computed(() => {
  const chosen = (order.value?.planIds || []).map((id) => planById.value[id]).filter(Boolean)
  return chosen.length ? chosen : plans.value
})
const printReport = () => window.print()
const latestSource = computed(() => reportPlans.value.map((p) => p.source.updatedAt).sort().at(-1))
</script>

<template>
  <div class="pt-28 md:pt-36 pb-32 px-5 md:px-12 max-w-[1440px] mx-auto print:pt-0">
    <div v-if="error" class="max-w-xl mx-auto text-center py-20">
      <Icon icon="lucide:file-x" class="text-5xl mx-auto mb-6 text-neutral-400" />
      <p class="text-xl font-bold mb-8">{{ error }}</p>
      <RouterLink to="/member?tab=reports" class="btn-luxury">返回我的報告</RouterLink>
    </div>

    <template v-else-if="order && category">
      <header class="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <span class="utility-label text-neutral-500">NTNU INSUREWISE 完整比較報告</span>
          <h1 class="text-4xl md:text-6xl font-black tracking-tighter mt-4">{{ category.name }}比較報告</h1>
          <p class="text-sm text-neutral-500 mt-3">訂單 {{ order.id }}・購買於 {{ dateTimeTW(order.paidAt) }}・共 {{ reportPlans.length }} 個方案</p>
        </div>
        <div class="flex gap-3 no-print">
          <RouterLink to="/member?tab=reports" class="btn-outline">返回</RouterLink>
          <button class="btn-luxury" @click="printReport"><Icon icon="lucide:printer" />列印／另存 PDF</button>
        </div>
      </header>

      <div class="space-y-10">
        <MockDataBanner />

        <section>
          <h2 class="text-2xl font-black tracking-tight mb-4">1. 購買時的條件</h2>
          <ConditionSummary v-if="order.conditionsSnapshot" :category="category" :conditions="order.conditionsSnapshot" readonly />
          <p v-else class="text-sm text-neutral-500">購買時尚未輸入個人條件，以下保費為基準費率。</p>
        </section>

        <section>
          <h2 class="text-2xl font-black tracking-tight mb-4">2. 完整比較表</h2>
          <CompareTable :plans="reportPlans" :category="category" :period-label="periodLabel" unlocked readonly />
        </section>

        <section v-if="reportPlans.length >= 2">
          <h2 class="text-2xl font-black tracking-tight mb-4">3. 保障差異與優缺點</h2>
          <div class="space-y-6">
            <DiffSummary :plans="reportPlans.slice(0, 4)" :category="category" />
            <ProsCons :plans="reportPlans" :category="category" unlocked />
          </div>
        </section>

        <section>
          <h2 class="text-2xl font-black tracking-tight mb-4">4. 全部事故情境理賠試算</h2>
          <div class="compare-table-container">
            <table class="compare-table">
              <thead>
                <tr>
                  <th class="sticky-col"><span class="utility-label text-neutral-400">情境（預設損失）</span></th>
                  <th v-for="p in reportPlans" :key="p.id"><span class="text-xs text-neutral-500">{{ p.company.shortName }}</span><div class="font-black">{{ p.name }}</div></th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="s in scenarios" :key="s.id">
                  <td class="sticky-col"><div class="font-bold text-sm">{{ s.name }}</div><div class="text-xs text-neutral-500">{{ money(s.defaultLoss) }}</div></td>
                  <td v-for="p in reportPlans" :key="p.id">
                    <div class="font-black text-lg" :class="simulateClaim(p, s.coverageKey, s.defaultLoss).payout ? '' : 'text-neutral-300'">{{ money(simulateClaim(p, s.coverageKey, s.defaultLoss).payout) }}</div>
                    <div class="text-xs text-neutral-500">自付 {{ money(simulateClaim(p, s.coverageKey, s.defaultLoss).outOfPocket) }}</div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p class="text-xs text-neutral-500 mt-3">試算為依公開條款與模擬資料計算之估算值，實際理賠以保險公司審核為準。</p>
        </section>

        <section>
          <h2 class="text-2xl font-black tracking-tight mb-4">5. 資料來源</h2>
          <ul class="text-sm space-y-2">
            <li v-for="p in reportPlans" :key="p.id" class="flex flex-wrap gap-x-3">
              <span class="font-bold">{{ p.company.name }}・{{ p.name }}</span><span class="text-neutral-500">{{ p.source.name }}，更新於 {{ dateTW(p.source.updatedAt) }}</span>
            </li>
          </ul>
          <p class="text-xs text-neutral-500 mt-4">最新資料日期：{{ dateTW(latestSource) }}。本報告僅供比較參考，不構成投保建議或保險契約。</p>
        </section>
      </div>
    </template>
  </div>
</template>
