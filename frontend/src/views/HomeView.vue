<script setup>
import { onMounted, ref } from 'vue'
import { Icon } from '@iconify/vue'
import CategoryShowcase from '@/components/home/CategoryShowcase.vue'
import { api } from '@/services/api'
import { categories } from '@/services/mock/categories'
import { money } from '@/logic/format'
import { PERIOD_LABEL } from '@/services/mock/categories'
import { useAssistantStore } from '@/stores/assistant'

const assistant = useAssistantStore()

const featured = ref([])
onMounted(async () => (featured.value = (await api.getFeaturedPlans()).slice(0, 2)))
const catOf = (id) => categories.find((c) => c.id === id)

const steps = [
  { icon: 'lucide:list-checks', title: '一次輸入條件', desc: '三個步驟填寫基本資料、預算與生活型態，之後所有頁面共用，不用重複填寫。' },
  { icon: 'lucide:columns-3', title: '同畫面並排比較', desc: '保費、保障額度、理賠條件、除外條款一次看完，還能篩選與排序。' },
  { icon: 'lucide:sparkles', title: 'AI推薦與決策輔助', desc: '直接問 AI 助手，回答幾個問題就推薦方案並說明原因；也可以自行比較，事故情境試算告訴您實際能賠多少。', ai: true },
]
</script>

<template>
  <div>
    <!-- 動畫展示（取代原 Hero 與產險類別導覽） -->
    <CategoryShowcase />

    <!-- 如何運作 -->
    <section class="py-20 md:py-32 px-5 md:px-12">
      <div v-reveal class="mb-14 md:mb-20">
        <span class="utility-label sc-red">三步驟完成比較</span>
        <h2 class="text-4xl md:text-5xl font-black tracking-tighter mt-4">不用反覆填資料、切換頁面</h2>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div v-for="(s, i) in steps" :key="s.title" v-reveal="i * 120" class="glass-card p-10 !rounded-[28px] hover:!border-red-600/50">
          <div class="flex items-center justify-between mb-8">
            <Icon :icon="s.icon" class="text-3xl sc-red" />
            <span class="text-5xl font-black text-white/10">0{{ i + 1 }}</span>
          </div>
          <h3 class="text-2xl font-black tracking-tight mb-3">{{ s.title }}</h3>
          <p class="text-sm text-neutral-400 leading-relaxed">{{ s.desc }}</p>
          <button v-if="s.ai" type="button" class="mt-6 inline-flex items-center gap-2 text-sm font-bold sc-red hover:underline underline-offset-8" data-testid="steps-ask-ai" @click="assistant.open({ startRecommend: true })">
            <Icon icon="lucide:bot" />問 AI 助手<Icon icon="lucide:arrow-right" />
          </button>
        </div>
      </div>
    </section>

    <!-- 精選方案 -->
    <section class="py-20 md:py-32 px-5 md:px-12 bg-white/[0.02] border-y border-white/10">
      <div v-reveal class="mb-14 md:mb-20">
        <span class="utility-label sc-red">熱門方案</span>
        <h2 class="text-4xl md:text-5xl font-black uppercase tracking-tighter mt-4">精選方案比價</h2>
      </div>
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
        <RouterLink v-for="(p, i) in featured" :key="p.id" v-reveal="i * 150" :to="`/compare/${p.categoryId}`" class="group block" :class="i % 2 ? 'lg:translate-y-24' : ''">
          <div class="relative aspect-[16/9] overflow-hidden rounded-2xl bg-neutral-900 border border-white/10 group-hover:border-red-600/50 transition-colors duration-500">
            <img :src="catOf(p.categoryId).image" :alt="catOf(p.categoryId).name" class="w-full h-full object-cover grayscale-reveal" />
            <div class="absolute inset-0 bg-black/10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-500">
              <div class="w-24 h-24 bg-[#dc2626] text-white rounded-full flex items-center justify-center">
                <span class="text-[10px] tracking-widest">查看比較</span>
              </div>
            </div>
          </div>
          <div class="mt-8 flex justify-between items-end gap-4">
            <div>
              <span class="utility-label text-neutral-400">{{ catOf(p.categoryId).name }}・{{ p.company.name }}</span>
              <h3 class="text-3xl font-black tracking-tighter mt-2">{{ p.name }}</h3>
              <div class="flex flex-wrap gap-x-3 gap-y-1 mt-3 text-neutral-400 text-xs tracking-widest">
                <span v-for="(c, k) in catOf(p.categoryId).coverages.filter((c) => p.coverages[c.key]).slice(0, 3)" :key="c.key">{{ k ? '• ' : '' }}{{ c.label }}</span>
              </div>
            </div>
            <div class="text-right shrink-0">
              <div class="text-2xl font-bold">{{ money(p.premium.amount) }}</div>
              <div class="text-xs text-neutral-400">{{ PERIOD_LABEL[catOf(p.categoryId).premiumPeriod] }}起</div>
            </div>
          </div>
        </RouterLink>
      </div>
      <div class="h-0 lg:h-24" />
    </section>

    <!-- 免費體驗 CTA -->
    <section class="py-24 md:py-40 px-5 md:px-12 text-center">
      <div v-reveal class="max-w-3xl mx-auto">
        <h2 class="text-4xl md:text-5xl font-black tracking-tighter mb-8">先免費比較，再決定要不要付費</h2>
        <p class="text-lg text-neutral-400 font-light mb-12 leading-relaxed">
          比較、篩選、術語解釋與推薦全部免費。需要完整理賠條件、除外條款與情境試算時，每類別 NT$99 一次付費，沒有其他費用。
        </p>
        <div class="flex flex-col sm:flex-row justify-center gap-4">
          <RouterLink to="/select" class="btn-luxury !py-5 !px-12 text-sm">免費開始比價</RouterLink>
          <RouterLink to="/checkout/car" class="btn-outline !py-5 !px-12 text-sm">看看完整報告有什麼</RouterLink>
        </div>
      </div>
    </section>
  </div>
</template>
