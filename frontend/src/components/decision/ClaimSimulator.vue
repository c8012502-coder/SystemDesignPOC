<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { Icon } from '@iconify/vue'
import { simulateClaim, validateLoss, REASON_TEXT } from '@/logic/claimSim'
import { money } from '@/logic/format'

// 事故情境理賠試算（decision-support: Claim scenario simulator / Simulator access by tier）
const props = defineProps({
  plans: { type: Array, required: true },
  category: { type: Object, required: true },
  scenarios: { type: Array, required: true },
  unlocked: Boolean,
})
const route = useRoute()

const activeId = ref(null)
const lossInput = ref('')
const committedLoss = ref(0)
const error = ref('')

const active = computed(() => props.scenarios.find((s) => s.id === activeId.value) || null)
const isLocked = (s) => !s.free && !props.unlocked
const lockedPick = ref(null)

watch(
  () => props.scenarios,
  (list) => {
    if (list.length && !activeId.value) pick(list[0])
  },
  { immediate: true },
)

function pick(s) {
  if (isLocked(s)) {
    lockedPick.value = s
    return
  }
  lockedPick.value = null
  activeId.value = s.id
  lossInput.value = s.defaultLoss
  committedLoss.value = s.defaultLoss
  error.value = ''
}

function onLossInput() {
  const msg = validateLoss(lossInput.value)
  error.value = msg || ''
  if (!msg) committedLoss.value = Number(lossInput.value)
}

const results = computed(() => (active.value ? props.plans.map((p) => ({ plan: p, ...simulateClaim(p, active.value.coverageKey, committedLoss.value) })) : []))
const bestPayout = computed(() => Math.max(...results.value.map((r) => r.payout), 0))
const coverageLabel = computed(() => props.category.coverages.find((c) => c.key === active.value?.coverageKey)?.label)
</script>

<template>
  <section class="p-7 md:p-10 rounded-[28px] bg-[#fdfaf7] border border-neutral-200">
    <div class="flex items-center gap-3 mb-3">
      <Icon icon="lucide:calculator" class="text-2xl" />
      <h2 class="text-2xl font-black tracking-tight">事故情境理賠試算</h2>
    </div>
    <p class="text-sm text-neutral-500 mb-8">選擇一個情境並調整損失金額，看看每個方案實際能賠多少、自己要付多少。</p>

    <div class="flex flex-wrap gap-3 mb-8" role="tablist" aria-label="事故情境">
      <button
        v-for="s in scenarios"
        :key="s.id"
        role="tab"
        :aria-selected="activeId === s.id"
        class="finfo-filter-pill inline-flex items-center gap-2"
        :class="{ active: activeId === s.id }"
        @click="pick(s)"
      >
        <Icon v-if="isLocked(s)" icon="lucide:lock" />{{ s.name }}
        <span v-if="s.free && !unlocked" class="text-[9px] opacity-60">免費</span>
      </button>
    </div>

    <div v-if="lockedPick" class="mb-8 p-6 rounded-2xl bg-[#2a2a2a] text-[#f5ede6] flex flex-col md:flex-row md:items-center gap-4 justify-between">
      <div>
        <div class="font-black text-lg flex items-center gap-2"><Icon icon="lucide:lock" />「{{ lockedPick.name }}」情境需解鎖</div>
        <p class="text-sm opacity-75 mt-1">{{ lockedPick.desc }}。購買完整報告即可使用全部情境試算。</p>
      </div>
      <RouterLink :to="{ path: `/checkout/${category.id}`, query: { from: route.fullPath } }" class="btn-luxury !bg-[#f5ede6] !text-[#2a2a2a] shrink-0">解鎖完整報告</RouterLink>
    </div>

    <template v-if="active">
      <div class="flex flex-col md:flex-row md:items-end gap-6 mb-8">
        <div class="flex-1">
          <div class="font-bold mb-1">{{ active.name }}</div>
          <p class="text-sm text-neutral-500">{{ active.desc }}（適用保障：{{ coverageLabel }}）</p>
        </div>
        <div class="md:w-64">
          <label for="loss" class="utility-label block mb-2">損失金額（NT$）</label>
          <input id="loss" v-model="lossInput" type="number" inputmode="numeric" min="0" step="1000" class="input-field" :class="{ 'has-error': error }" :aria-invalid="!!error" @input="onLossInput" />
          <p v-if="error" class="mt-2 text-xs text-red-700" role="alert">{{ error }}</p>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div v-for="r in results" :key="r.plan.id" class="p-6 rounded-2xl border" :class="r.payout === bestPayout && r.payout > 0 ? 'border-[#2a2a2a] bg-white' : 'border-neutral-200 bg-white/60'">
          <span class="utility-label text-neutral-400 !tracking-[0.2em]">{{ r.plan.company.shortName }}</span>
          <div class="font-black mt-1 mb-4">{{ r.plan.name }}</div>
          <div class="text-xs text-neutral-500">保險公司理賠</div>
          <div class="text-3xl font-black tracking-tight" :class="r.payout === 0 ? 'text-neutral-400' : ''">{{ money(r.payout) }}</div>
          <div class="text-xs text-neutral-500 mt-3">您需自付</div>
          <div class="text-lg font-bold">{{ money(r.outOfPocket) }}</div>
          <p class="text-xs mt-4 pt-3 border-t border-neutral-100" :class="r.reason === 'not-covered' ? 'text-rose-700' : 'text-neutral-500'">
            {{ REASON_TEXT[r.reason] }}<template v-if="r.reason !== 'not-covered'">（保額 {{ money(r.amount) }}・自負額 {{ money(r.deductible) }}）</template>
          </p>
        </div>
      </div>
      <p class="text-xs text-neutral-500 mt-6 flex gap-2"><Icon icon="lucide:info" class="shrink-0 mt-0.5" />試算結果為依公開條款與模擬資料計算之估算值，實際理賠金額以保險公司審核為準。</p>
    </template>
  </section>
</template>
