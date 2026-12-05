<script setup>
import { computed } from 'vue'
import { Icon } from '@iconify/vue'
import TermLink from '@/components/ui/TermLink.vue'
import SourceInfo from '@/components/ui/SourceInfo.vue'
import LockedList from '@/components/ui/LockedList.vue'
import FavoriteButton from '@/components/ui/FavoriteButton.vue'
import { rowIsUniform } from '@/logic/filterSort'
import { amountShort, coverageText, money } from '@/logic/format'
import { FREE_LIMITS } from '@/config'

// 並排比較表（plan-comparison: Side-by-side comparison table）
// 保費、保障額度、保障項目、自負額、理賠條件、除外條款全部在同一張表
const props = defineProps({
  plans: { type: Array, required: true },
  category: { type: Object, required: true },
  periodLabel: String,
  unlocked: Boolean,
  scores: { type: Object, default: () => ({}) },
  selected: { type: Array, default: () => [] },
  diffOnly: Boolean,
  readonly: Boolean, // 報告頁：不顯示勾選與收藏
})
const emit = defineEmits(['toggle-select'])

const maxDeductible = (p) => Math.max(0, ...Object.values(p.coverages).map((c) => c.deductible || 0))

const rows = computed(() => {
  const r = [
    { id: 'premium', label: `${props.periodLabel}保費`, kind: 'premium', value: (p) => p.premium.amount },
    { id: 'total', label: '主要保障額度', sub: '各項保額加總', kind: 'total', value: (p) => p.totalCoverage },
  ]
  if (!props.readonly && Object.keys(props.scores).length) r.push({ id: 'score', label: '推薦分數', kind: 'score', value: (p) => props.scores[p.id]?.score })
  for (const c of props.category.coverages) {
    r.push({ id: 'cov-' + c.key, label: c.label, term: c.term, kind: 'coverage', key: c.key, value: (p) => p.coverages[c.key] || null })
  }
  r.push(
    { id: 'deductible', label: '最高自負額', term: 'deductible', kind: 'deductible', value: maxDeductible },
    { id: 'claimDays', label: '平均理賠天數', kind: 'claimDays', value: (p) => p.company.claimDays },
    { id: 'claimTerms', label: '理賠條件', kind: 'claimTerms', value: (p) => p.claimTerms },
    { id: 'exclusions', label: '除外條款', term: 'exclusion', kind: 'exclusions', value: (p) => p.exclusions },
  )
  return r
})

const visibleRows = computed(() => (props.diffOnly ? rows.value.filter((row) => !rowIsUniform(props.plans, row.value)) : rows.value))
const hiddenCount = computed(() => rows.value.length - visibleRows.value.length)
const isSel = (p) => props.selected.includes(p.id)
const colClass = (p) => (isSel(p) ? 'bg-[#2a2a2a]/[0.04]' : '')
</script>

<template>
  <div>
    <p v-if="diffOnly && hiddenCount" class="text-xs text-neutral-500 mb-3">已隱藏 {{ hiddenCount }} 列所有方案都相同的項目</p>
    <div class="compare-table-container">
      <table class="compare-table">
        <thead>
          <tr>
            <th class="sticky-col align-bottom"><span class="utility-label text-neutral-400">比較項目</span></th>
            <th v-for="p in plans" :key="p.id" class="align-top" :class="colClass(p)">
              <div class="flex justify-between items-start gap-3 mb-3">
                <span class="utility-label text-neutral-400 !tracking-[0.25em]">{{ p.company.name }}</span>
                <FavoriteButton v-if="!readonly" :plan-id="p.id" :category-id="category.id" />
              </div>
              <span v-if="p.badge" class="inline-block px-3 py-1 bg-[#2a2a2a] text-white text-[9px] font-black tracking-widest rounded-full mb-2">{{ p.badge }}</span>
              <h3 class="text-xl md:text-2xl font-black tracking-tighter leading-tight">{{ p.name }}</h3>
              <p class="text-xs text-neutral-500 mt-1">{{ p.subtitle }}</p>
              <label v-if="!readonly" class="mt-4 flex items-center gap-2 text-xs font-bold cursor-pointer w-fit">
                <input type="checkbox" class="custom-checkbox" :checked="isSel(p)" :disabled="!isSel(p) && selected.length >= 4" @change="emit('toggle-select', p.id)" />
                加入決策比較
              </label>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in visibleRows" :key="row.id">
            <td class="sticky-col">
              <div class="text-[11px] font-bold tracking-widest">
                <TermLink v-if="row.term && row.kind !== 'coverage'" :id="row.term" :label="row.label" />
                <template v-else>{{ row.label }}</template>
              </div>
              <div v-if="row.sub" class="text-[10px] text-neutral-400 mt-1">{{ row.sub }}</div>
              <TermLink v-if="row.kind === 'coverage' && row.term" :id="row.term" label="這是什麼？" class="!text-[10px] !font-normal text-neutral-500 mt-1" />
            </td>
            <td v-for="p in plans" :key="p.id" :class="colClass(p)">
              <template v-if="row.kind === 'premium'">
                <div class="flex items-center gap-2 flex-wrap">
                  <span class="text-2xl font-black">{{ money(p.premium.amount) }}</span>
                  <SourceInfo :plan="p" />
                </div>
              </template>
              <span v-else-if="row.kind === 'total'" class="text-lg font-bold">{{ amountShort(p.totalCoverage) }}</span>
              <div v-else-if="row.kind === 'score'" class="flex items-center gap-3">
                <span class="text-lg font-black w-8">{{ scores[p.id]?.score }}</span>
                <span class="h-1.5 flex-1 bg-neutral-200 rounded-full overflow-hidden"><span class="block h-full bg-[#2a2a2a]" :style="{ width: (scores[p.id]?.score || 0) + '%' }" /></span>
              </div>
              <template v-else-if="row.kind === 'coverage'">
                <div v-if="p.coverages[row.key]" class="flex items-start gap-2">
                  <Icon icon="lucide:check" class="text-xl shrink-0" aria-label="有涵蓋" />
                  <div class="text-sm">
                    <div class="font-semibold">{{ coverageText(p.coverages[row.key]) }}</div>
                    <div v-if="p.coverages[row.key].deductible" class="text-xs text-neutral-500">自負額 {{ money(p.coverages[row.key].deductible) }}</div>
                  </div>
                </div>
                <Icon v-else icon="lucide:x" class="text-xl text-neutral-300" aria-label="未涵蓋" />
              </template>
              <span v-else-if="row.kind === 'deductible'" class="text-sm">{{ maxDeductible(p) ? money(maxDeductible(p)) : '無自負額' }}</span>
              <span v-else-if="row.kind === 'claimDays'" class="text-sm">約 {{ p.company.claimDays }} 個工作天</span>
              <LockedList v-else-if="row.kind === 'claimTerms'" :items="p.claimTerms" :unlocked="unlocked" :free-count="FREE_LIMITS.claimTerms" :category-id="category.id" class="text-xs text-neutral-700" />
              <LockedList v-else-if="row.kind === 'exclusions'" :items="p.exclusions" :unlocked="unlocked" :free-count="FREE_LIMITS.exclusions" :category-id="category.id" icon="lucide:ban" class="text-xs text-neutral-700" />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
