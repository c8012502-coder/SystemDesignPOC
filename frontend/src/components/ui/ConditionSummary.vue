<script setup>
import { computed } from 'vue'
import { Icon } from '@iconify/vue'
import { LIFESTYLE_OPTIONS, RISK_OPTIONS } from '@/services/mock/categories'
import { money } from '@/logic/format'

// 目前條件摘要＋修改條件（insurance-search: Edit conditions summary）
const props = defineProps({ category: { type: Object, required: true }, conditions: { type: Object, default: null }, readonly: Boolean })

const chips = computed(() => {
  const c = props.conditions
  if (!c) return []
  const out = []
  for (const f of props.category.conditionFields) {
    const v = c.basics?.[f.key]
    if (v === undefined || v === '') continue
    const label = f.type === 'select' ? f.options.find((o) => o.value === String(v))?.label : `${v} ${f.unit || ''}`
    out.push(`${f.label}：${label}`)
  }
  out.push(`預算：${c.budgetMin ? money(c.budgetMin) + '–' : '≤ '}${money(c.budgetMax)}`)
  if (c.requiredCoverages?.length) {
    out.push('必要保障：' + c.requiredCoverages.map((k) => props.category.coverages.find((x) => x.key === k)?.label).join('、'))
  }
  if (c.lifestyle?.length) out.push('生活型態：' + c.lifestyle.map((id) => LIFESTYLE_OPTIONS.find((o) => o.id === id)?.label).join('、'))
  if (c.riskLevel) out.push('風險偏好：' + RISK_OPTIONS.find((o) => o.id === c.riskLevel)?.label)
  return out
})
</script>

<template>
  <div class="flex flex-col md:flex-row md:items-center gap-4 justify-between p-5 md:p-6 rounded-2xl bg-[#fdfaf7] border border-neutral-200">
    <div class="flex flex-wrap gap-2 items-center">
      <span class="utility-label text-neutral-400 mr-2">您的條件</span>
      <span v-for="c in chips" :key="c" class="text-xs px-3 py-1.5 rounded-full bg-[#ede4dc]">{{ c }}</span>
    </div>
    <RouterLink v-if="!readonly" :to="`/quote/${category.id}`" class="btn-outline !py-2.5 !px-5 shrink-0">
      <Icon icon="lucide:pencil" />修改條件
    </RouterLink>
  </div>
</template>
