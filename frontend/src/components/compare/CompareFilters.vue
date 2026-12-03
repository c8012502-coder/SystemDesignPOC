<script setup>
import { Icon } from '@iconify/vue'
import { companies } from '@/services/mock/companies'
import { emptyFilters } from '@/logic/filterSort'

// 篩選條件（plan-comparison: Filter plans）；直接修改傳入的 filters 物件（store 狀態）
const props = defineProps({
  filters: { type: Object, required: true },
  category: { type: Object, required: true },
  periodLabel: String,
  availableCompanies: { type: Array, default: () => [] },
})

const COVERAGE_STEPS = [
  { value: null, label: '不限' },
  { value: 1000000, label: '100 萬以上' },
  { value: 3000000, label: '300 萬以上' },
  { value: 5000000, label: '500 萬以上' },
  { value: 10000000, label: '1,000 萬以上' },
  { value: 20000000, label: '2,000 萬以上' },
]

function toggle(list, v) {
  const i = list.indexOf(v)
  i >= 0 ? list.splice(i, 1) : list.push(v)
}

function clearAll() {
  Object.assign(props.filters, emptyFilters())
}
</script>

<template>
  <div class="space-y-8">
    <div class="flex justify-between items-center">
      <span class="utility-label">篩選條件</span>
      <button class="text-xs underline underline-offset-4 text-neutral-500 hover:text-neutral-900" @click="clearAll">清除篩選</button>
    </div>

    <fieldset>
      <legend class="text-sm font-bold mb-3">保費預算（{{ periodLabel }}）</legend>
      <div class="grid grid-cols-[1fr_auto_1fr] gap-2 items-center">
        <input v-model.number="filters.premiumMin" type="number" min="0" placeholder="不限" aria-label="保費下限" class="input-field !py-2.5 !px-3 text-sm" />
        <span class="text-neutral-400">—</span>
        <input v-model.number="filters.premiumMax" type="number" min="0" placeholder="不限" aria-label="保費上限" class="input-field !py-2.5 !px-3 text-sm" />
      </div>
    </fieldset>

    <fieldset>
      <legend class="text-sm font-bold mb-3">最低保障額度（各項保額加總）</legend>
      <select v-model="filters.minCoverage" class="input-field !py-2.5 text-sm" aria-label="最低保障額度">
        <option v-for="s in COVERAGE_STEPS" :key="String(s.value)" :value="s.value">{{ s.label }}</option>
      </select>
    </fieldset>

    <fieldset>
      <legend class="text-sm font-bold mb-3">保險公司</legend>
      <div class="space-y-2.5">
        <label v-for="c in companies.filter((c) => availableCompanies.includes(c.id))" :key="c.id" class="flex items-center gap-3 text-sm cursor-pointer">
          <input type="checkbox" class="custom-checkbox" :checked="filters.companies.includes(c.id)" @change="toggle(filters.companies, c.id)" />{{ c.name }}
        </label>
      </div>
      <p class="text-[11px] text-neutral-400 mt-2">都不勾選＝不限公司</p>
    </fieldset>

    <fieldset>
      <legend class="text-sm font-bold mb-3">必須包含的保障</legend>
      <div class="flex flex-wrap gap-2">
        <button
          v-for="c in category.coverages"
          :key="c.key"
          type="button"
          class="chip-check !text-xs !py-2 !px-3"
          :class="{ checked: filters.requiredCoverages.includes(c.key) }"
          :aria-pressed="filters.requiredCoverages.includes(c.key)"
          @click="toggle(filters.requiredCoverages, c.key)"
        >
          <Icon :icon="filters.requiredCoverages.includes(c.key) ? 'lucide:check' : 'lucide:plus'" />{{ c.label }}
        </button>
      </div>
    </fieldset>
  </div>
</template>
