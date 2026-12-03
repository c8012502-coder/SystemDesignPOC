<script setup>
import { ref } from 'vue'
import { Icon } from '@iconify/vue'
import { dateTW } from '@/logic/format'

// 保費資料來源資訊圖示與彈窗（premium-data-source）
defineProps({ plan: { type: Object, required: true } })
const open = ref(false)
const TYPE_LABEL = { official: '保險公司官網公告', regulator: '主管機關公開資料', estimate: '本站估算', mock: '模擬資料（原型）' }
</script>

<template>
  <span class="relative inline-flex items-center gap-1.5 align-middle">
    <span v-if="plan.premium.estimated" class="text-[10px] font-black tracking-widest px-2 py-0.5 rounded-full bg-[#ede4dc]" title="依您的條件估算">估算</span>
    <button type="button" class="text-neutral-400 hover:text-neutral-900" :aria-expanded="open" aria-label="查看保費資料來源" @click.stop="open = !open">
      <Icon icon="lucide:info" class="text-base" />
    </button>
    <div v-if="open" class="absolute z-30 top-7 left-1/2 -translate-x-1/2 w-72 bg-white rounded-2xl shadow-2xl border border-neutral-200 p-5 text-left font-normal text-xs leading-relaxed text-neutral-700" @click.stop>
      <div class="flex justify-between items-center mb-3">
        <span class="utility-label">資料來源</span>
        <button aria-label="關閉" @click="open = false"><Icon icon="lucide:x" /></button>
      </div>
      <dl class="space-y-2">
        <div><dt class="text-neutral-400">來源名稱</dt><dd class="font-semibold text-neutral-900">{{ plan.source.name }}</dd></div>
        <div><dt class="text-neutral-400">來源類型</dt><dd>{{ TYPE_LABEL[plan.source.type] }}</dd></div>
        <div><dt class="text-neutral-400">最後更新</dt><dd>{{ dateTW(plan.source.updatedAt) }}</dd></div>
        <div>
          <dt class="text-neutral-400">來源連結</dt>
          <dd><a v-if="plan.source.url" :href="plan.source.url" target="_blank" rel="noopener" class="underline">開啟原始資料</a><span v-else>原型階段無外部連結</span></dd>
        </div>
        <div v-if="plan.premium.estimated" class="pt-2 border-t border-neutral-100">
          <dt class="text-neutral-400">估算說明</dt>
          <dd>{{ plan.premium.basis }}。實際保費以保險公司核保為準。</dd>
        </div>
      </dl>
    </div>
  </span>
</template>
