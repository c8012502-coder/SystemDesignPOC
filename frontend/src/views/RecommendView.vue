<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { Icon } from '@iconify/vue'
import MockDataBanner from '@/components/layout/MockDataBanner.vue'
import ConditionSummary from '@/components/ui/ConditionSummary.vue'
import SourceInfo from '@/components/ui/SourceInfo.vue'
import FavoriteButton from '@/components/ui/FavoriteButton.vue'
import RichText from '@/components/ui/RichText.vue'
import { useCategoryData } from '@/composables/useCategoryData'
import { topRecommendations } from '@/logic/recommend'
import { amountShort, money } from '@/logic/format'
import { useCompareStore } from '@/stores/compare'

const route = useRoute()
const categoryId = computed(() => route.params.category)
const { category, plans, conditions, hasConditions, periodLabel, ctx, loading } = useCategoryData(categoryId)
const compareStore = useCompareStore()

const top = computed(() => (hasConditions.value && plans.value.length ? topRecommendations(plans.value, conditions.value, ctx.value, 3) : []))

const covIcon = (key) => ({ thirdPartyBodily: 'lucide:users', thirdPartyProperty: 'lucide:car-front', collision: 'lucide:shield-check', theft: 'lucide:key-round', flood: 'lucide:cloud-rain', excessLiability: 'lucide:shield-plus', riderInjury: 'lucide:heart-pulse', roadside: 'lucide:truck', medicalAbroad: 'lucide:stethoscope', flightDelay: 'lucide:plane', baggageLoss: 'lucide:luggage', tripCancel: 'lucide:calendar-x', emergencyAssist: 'lucide:siren', accidentDeath: 'lucide:user-check', fire: 'lucide:flame', earthquake: 'lucide:activity', typhoonFlood: 'lucide:cloud-rain', theftHome: 'lucide:key-round', publicLiability: 'lucide:users', contents: 'lucide:sofa' })[key] || 'lucide:check'

function addToCompare(planId) {
  compareStore.ensure(categoryId.value, conditions.value)
  compareStore.select(categoryId.value, planId)
}
</script>

<template>
  <div class="pt-28 md:pt-32 pb-32 md:pb-40 px-5 md:px-12 max-w-[1440px] mx-auto w-full">
    <template v-if="category">
      <header class="mb-12">
        <span v-reveal class="utility-label text-neutral-400">智能診斷分析・{{ category.name }}</span>
        <h1 v-reveal="100" class="text-5xl md:text-7xl font-black tracking-tighter mt-4 leading-[0.95]">
          為您精選的<br /><span class="italic font-light text-neutral-500">最佳保障組合</span>
        </h1>
        <div class="mt-8 h-px bg-neutral-200 w-full max-w-2xl" />
      </header>

      <!-- 尚未輸入條件 -->
      <div v-if="!hasConditions" v-reveal class="p-10 md:p-16 rounded-[32px] bg-[#fdfaf7] border border-neutral-200 text-center max-w-3xl mx-auto">
        <Icon icon="lucide:clipboard-list" class="text-5xl mx-auto mb-6" />
        <h2 class="text-3xl font-black tracking-tight mb-4">先告訴我們您的需求</h2>
        <p class="text-neutral-600 mb-10 leading-relaxed">推薦會依照您的預算、需要的保障、生活型態與風險偏好計算。只要三個步驟，約一分鐘。</p>
        <RouterLink :to="`/quote/${category.id}`" class="btn-luxury !py-4 !px-10">開始輸入條件</RouterLink>
      </div>

      <template v-else>
        <div class="space-y-4 mb-12">
          <MockDataBanner />
          <ConditionSummary :category="category" :conditions="conditions" />
        </div>

        <div v-if="loading" class="py-24 text-center text-neutral-400">計算推薦中…</div>
        <div v-else class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          <article v-for="(r, i) in top" :key="r.plan.id" v-reveal="i * 120" class="package-card group rounded-3xl overflow-hidden border border-neutral-200 flex flex-col" :class="i === 0 ? 'ring-2 ring-[#2a2a2a]' : ''">
            <div class="aspect-[16/9] overflow-hidden bg-neutral-200 relative">
              <img :src="category.image" :alt="category.name" class="w-full h-full object-cover grayscale-reveal" />
              <div class="absolute top-5 left-5 flex gap-2">
                <span v-if="i === 0" class="bg-[#2a2a2a] text-[#f5ede6] px-4 py-1.5 rounded-full text-[10px] font-black tracking-widest">最適合您</span>
                <span v-else class="bg-white/90 backdrop-blur px-4 py-1.5 rounded-full text-[10px] font-black tracking-widest">第 {{ i + 1 }} 名</span>
              </div>
              <div class="absolute top-4 right-4"><FavoriteButton :plan-id="r.plan.id" :category-id="category.id" dark /></div>
              <div class="absolute bottom-4 right-4 bg-white/95 rounded-2xl px-4 py-2 text-center">
                <div class="text-2xl font-black leading-none">{{ r.score }}</div>
                <div class="text-[9px] tracking-widest text-neutral-500 mt-1">推薦分數</div>
              </div>
            </div>
            <div class="p-7 md:p-9 flex-1 flex flex-col">
              <span class="utility-label text-neutral-400 mb-2">{{ r.plan.company.name }}</span>
              <h3 class="text-3xl font-black tracking-tighter mb-5">{{ r.plan.name }}</h3>

              <div class="space-y-1 mb-6">
                <div v-for="c in category.coverages.filter((c) => r.plan.coverages[c.key]).slice(0, 4)" :key="c.key" class="flex items-center gap-4 py-2.5 border-b border-neutral-100">
                  <Icon :icon="covIcon(c.key)" class="text-lg text-neutral-400 shrink-0" />
                  <span class="text-sm font-medium flex-1">{{ c.label }}</span>
                  <span class="text-sm text-neutral-500">{{ amountShort(r.plan.coverages[c.key].amount) }}</span>
                </div>
              </div>

              <div class="mb-5">
                <span class="utility-label text-neutral-500 block mb-3">推薦原因</span>
                <ul class="space-y-2">
                  <li v-for="reason in r.reasons" :key="reason" class="flex gap-2 text-sm leading-relaxed"><Icon icon="lucide:circle-check" class="shrink-0 mt-0.5 text-emerald-700" />{{ reason }}</li>
                </ul>
              </div>
              <div class="mb-8">
                <span class="utility-label text-neutral-500 block mb-3">需注意</span>
                <ul class="space-y-2">
                  <li v-for="c in r.cautions" :key="c" class="flex gap-2 text-sm leading-relaxed text-neutral-700"><Icon icon="lucide:triangle-alert" class="shrink-0 mt-0.5 text-amber-600" /><RichText :text="c" /></li>
                </ul>
              </div>

              <div class="mt-auto pt-4">
                <div class="flex items-end justify-between mb-6">
                  <div>
                    <span class="utility-label text-[9px] text-neutral-400">預估{{ periodLabel }}保費</span>
                    <div class="flex items-center gap-2"><span class="text-4xl font-black tracking-tighter">{{ money(r.plan.premium.amount) }}</span><SourceInfo :plan="r.plan" /></div>
                  </div>
                </div>
                <div class="grid grid-cols-2 gap-3">
                  <button class="btn-outline !px-3 !rounded-xl" @click="addToCompare(r.plan.id)">
                    <Icon :icon="compareStore.byCategory[category.id]?.selected.includes(r.plan.id) ? 'lucide:check' : 'lucide:plus'" />加入比較
                  </button>
                  <RouterLink :to="{ path: `/compare/${category.id}`, query: { select: r.plan.id } }" class="btn-luxury !px-3 !rounded-xl">查看詳細比較</RouterLink>
                </div>
              </div>
            </div>
          </article>
        </div>

        <div v-reveal class="mt-20 md:mt-32 p-8 md:p-12 border border-neutral-200 rounded-[40px] flex flex-col md:flex-row items-center justify-between gap-8">
          <div class="flex-1">
            <h4 class="text-3xl md:text-4xl font-black tracking-tighter mb-4">找不到完美的方案？</h4>
            <p class="text-neutral-500 font-light leading-relaxed">調整條件重新計算，或回到比較頁自行篩選、排序，也可以問問右下角的 AI 助手。</p>
          </div>
          <div class="flex flex-col sm:flex-row gap-4">
            <RouterLink :to="`/quote/${category.id}`" class="btn-luxury">調整條件</RouterLink>
            <RouterLink :to="`/compare/${category.id}`" class="btn-outline">返回比較全部方案</RouterLink>
          </div>
        </div>
      </template>
    </template>
  </div>
</template>
