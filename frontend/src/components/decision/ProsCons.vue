<script setup>
import { Icon } from '@iconify/vue'
import LockedList from '@/components/ui/LockedList.vue'
import { FREE_LIMITS } from '@/config'

defineProps({ plans: { type: Array, required: true }, category: { type: Object, required: true }, unlocked: Boolean })
</script>

<template>
  <section class="p-7 md:p-10 rounded-[28px] bg-[#fdfaf7] border border-neutral-200">
    <div class="flex items-center gap-3 mb-8">
      <Icon icon="lucide:scale" class="text-2xl" />
      <h2 class="text-2xl font-black tracking-tight">優缺點分析</h2>
      <span class="ml-auto text-[10px] font-black tracking-widest px-3 py-1 rounded-full" :class="unlocked ? 'bg-[#2a2a2a] text-[#f5ede6]' : 'bg-[#ede4dc]'">{{ unlocked ? '已解鎖' : '部分免費' }}</span>
    </div>
    <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
      <div v-for="p in plans" :key="p.id" class="p-6 rounded-2xl border border-neutral-200 bg-white/60">
        <span class="utility-label text-neutral-400 !tracking-[0.2em]">{{ p.company.name }}</span>
        <h3 class="text-lg font-black tracking-tight mt-1 mb-5">{{ p.name }}</h3>
        <div class="mb-5">
          <div class="flex items-center gap-2 text-xs font-black tracking-widest text-emerald-800 mb-3"><Icon icon="lucide:thumbs-up" />優點</div>
          <LockedList :items="p.pros" :unlocked="unlocked" :free-count="FREE_LIMITS.pros" :category-id="category.id" icon="lucide:plus" class="text-sm" />
        </div>
        <div>
          <div class="flex items-center gap-2 text-xs font-black tracking-widest text-rose-800 mb-3"><Icon icon="lucide:thumbs-down" />缺點</div>
          <LockedList :items="p.cons" :unlocked="unlocked" :free-count="FREE_LIMITS.cons" :category-id="category.id" icon="lucide:minus" class="text-sm" />
        </div>
      </div>
    </div>
  </section>
</template>
