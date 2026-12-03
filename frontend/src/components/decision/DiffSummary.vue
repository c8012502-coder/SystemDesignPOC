<script setup>
import { computed } from 'vue'
import { Icon } from '@iconify/vue'
import { coverageDifferences } from '@/logic/diff'

const props = defineProps({ plans: { type: Array, required: true }, category: { type: Object, required: true } })
const lines = computed(() => coverageDifferences(props.plans, props.category.coverages))
</script>

<template>
  <section class="p-7 md:p-10 rounded-[28px] bg-[#fdfaf7] border border-neutral-200">
    <div class="flex items-center gap-3 mb-6">
      <Icon icon="lucide:git-compare" class="text-2xl" />
      <h2 class="text-2xl font-black tracking-tight">保障差異摘要</h2>
      <span class="ml-auto text-[10px] font-black tracking-widest px-3 py-1 rounded-full bg-[#ede4dc]">免費</span>
    </div>
    <ul v-if="lines.length" class="space-y-3">
      <li v-for="l in lines" :key="l" class="flex gap-3 text-sm leading-relaxed"><span class="w-1.5 h-1.5 rounded-full bg-[#2a2a2a] mt-2 shrink-0" />{{ l }}</li>
    </ul>
    <p v-else class="text-sm text-neutral-500">這些方案的保障項目與保費完全相同。</p>
  </section>
</template>
