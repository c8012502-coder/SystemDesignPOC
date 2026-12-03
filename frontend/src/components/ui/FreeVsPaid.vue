<script setup>
import { Icon } from '@iconify/vue'
import { REPORT_PRICE } from '@/config'

// 免費 vs 完整報告對照（report-purchase: Free vs paid comparison）
defineProps({ compact: Boolean })

const rows = [
  { label: '一次輸入條件，產生各家比較結果', free: true, paid: true },
  { label: '並排比較保費、保障額度、保障項目、自負額', free: true, paid: true },
  { label: '依預算、保額、公司、保障項目篩選與排序', free: true, paid: true },
  { label: '保險術語白話解釋與案例', free: true, paid: true },
  { label: '個人化推薦與推薦原因', free: true, paid: true },
  { label: '保障差異摘要', free: true, paid: true },
  { label: '事故情境理賠試算', free: '第 1 個情境', paid: '全部情境' },
  { label: '理賠條件', free: '摘要 1 項', paid: '完整條款' },
  { label: '除外條款', free: '摘要 1 項', paid: '完整條款' },
  { label: '優缺點分析', free: '各 1 項', paid: '完整分析' },
  { label: '可列印／另存 PDF 的完整報告', free: false, paid: true },
  { label: '永久保存於會員中心', free: false, paid: true },
]
</script>

<template>
  <div class="rounded-[28px] border border-neutral-200 bg-[#fdfaf7] overflow-hidden">
    <div class="grid grid-cols-[1fr_88px_88px] md:grid-cols-[1fr_140px_140px] items-center bg-[#2a2a2a] text-[#f5ede6] px-5 md:px-8 py-4">
      <span class="utility-label">功能</span>
      <span class="utility-label text-center">免費</span>
      <span class="utility-label text-center">完整報告<br class="md:hidden" /><span class="opacity-60 normal-case tracking-normal"> NT${{ REPORT_PRICE }}</span></span>
    </div>
    <div v-for="r in compact ? rows.slice(6) : rows" :key="r.label" class="grid grid-cols-[1fr_88px_88px] md:grid-cols-[1fr_140px_140px] items-center px-5 md:px-8 py-3.5 border-b border-neutral-100 last:border-0 text-sm">
      <span>{{ r.label }}</span>
      <span class="text-center">
        <Icon v-if="r.free === true" icon="lucide:check" class="inline text-lg" />
        <Icon v-else-if="r.free === false" icon="lucide:minus" class="inline text-lg text-neutral-300" />
        <span v-else class="text-xs text-neutral-500">{{ r.free }}</span>
      </span>
      <span class="text-center font-bold">
        <Icon v-if="r.paid === true" icon="lucide:check" class="inline text-lg" />
        <span v-else class="text-xs">{{ r.paid }}</span>
      </span>
    </div>
  </div>
</template>
