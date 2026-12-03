<script setup>
import { onMounted, ref } from 'vue'
import { Icon } from '@iconify/vue'
import { api } from '@/services/api'
import { categories } from '@/services/mock/categories'
import { money } from '@/logic/format'
import { PERIOD_LABEL } from '@/services/mock/categories'

const featured = ref([])
onMounted(async () => (featured.value = (await api.getFeaturedPlans()).slice(0, 2)))
const catOf = (id) => categories.find((c) => c.id === id)

const steps = [
  { icon: 'lucide:list-checks', title: '一次輸入條件', desc: '三個步驟填寫基本資料、預算與生活型態，之後所有頁面共用，不用重複填寫。' },
  { icon: 'lucide:columns-3', title: '同畫面並排比較', desc: '保費、保障額度、理賠條件、除外條款一次看完，還能篩選與排序。' },
  { icon: 'lucide:sparkles', title: '推薦與決策輔助', desc: '依您的需求推薦方案並說明原因，事故情境試算告訴您實際能賠多少。' },
]
</script>

<template>
  <div>
    <!-- Hero -->
    <section class="min-h-screen pt-28 md:pt-32 pb-20 px-5 md:px-12 flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
      <div class="flex-1 w-full">
        <span v-reveal class="utility-label text-neutral-500">產險比價平台</span>
        <h1 v-reveal="100" class="hero-text font-black mt-6">
          找到符合你需求<br />
          <span class="italic font-light text-neutral-500">和預算的產險</span>
        </h1>
        <p v-reveal="200" class="mt-8 max-w-xl text-lg text-neutral-600 font-light leading-relaxed">
          汽車險、機車險、旅平險、住宅火險，一次輸入條件即可並排比較各家產險公司，專業術語都有白話解釋。
        </p>
        <div v-reveal="300" class="mt-10 flex flex-wrap gap-3">
          <RouterLink v-for="c in categories" :key="c.id" :to="`/quote/${c.id}`" class="finfo-filter-pill inline-flex items-center gap-2">
            <Icon :icon="c.icon" class="text-base" />{{ c.name }}
          </RouterLink>
        </div>
        <RouterLink v-reveal="400" to="/select" class="mt-10 inline-flex items-center gap-4 border-b border-neutral-400 pb-2 utility-label text-neutral-800 group">
          開始您的保險診斷 <span class="triangle-pointer group-hover:translate-x-2 luxury-ease" />
        </RouterLink>
      </div>
      <div v-reveal="300" class="flex-1 w-full relative group">
        <div class="rounded-[24px] overflow-hidden aspect-[16/10] bg-neutral-200 shadow-xl">
          <img src="https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&q=80&w=1200" alt="城市道路與車流" class="w-full h-full object-cover grayscale-reveal" />
        </div>
        <div class="absolute -bottom-6 left-6 md:-left-6 bg-[#fdfaf7] rounded-2xl shadow-xl px-6 py-4 flex items-center gap-4">
          <Icon icon="lucide:badge-check" class="text-3xl" />
          <div>
            <div class="text-2xl font-black">6 家 × 25 方案</div>
            <div class="text-xs text-neutral-500">原型模擬資料</div>
          </div>
        </div>
      </div>
    </section>

    <!-- 類別導覽 -->
    <section class="bg-[#ede4dc] py-20 md:py-32 px-5 md:px-12">
      <div v-reveal class="mb-14 md:mb-24 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <h2 class="text-4xl md:text-6xl font-black uppercase tracking-tighter">產險類別導覽</h2>
        <RouterLink to="/select" class="utility-label border-b border-neutral-400 pb-1 w-fit">查看全部類別</RouterLink>
      </div>
      <div v-reveal class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-l border-neutral-300">
        <RouterLink
          v-for="c in categories"
          :key="c.id"
          :to="`/quote/${c.id}`"
          class="p-10 md:p-12 border-r border-b border-neutral-300 hover:bg-[#2a2a2a] hover:text-[#f5ede6] luxury-ease group"
        >
          <Icon :icon="c.icon" class="text-4xl mb-8" />
          <h3 class="text-xl font-bold mb-4">{{ c.name }}</h3>
          <p class="text-neutral-500 group-hover:text-white/80 text-sm leading-relaxed luxury-ease">{{ c.description }}</p>
        </RouterLink>
      </div>
    </section>

    <!-- 如何運作 -->
    <section class="py-20 md:py-32 px-5 md:px-12">
      <div v-reveal class="mb-14 md:mb-20">
        <span class="utility-label text-neutral-500">三步驟完成比較</span>
        <h2 class="text-4xl md:text-5xl font-black tracking-tighter mt-4">不用反覆填資料、切換頁面</h2>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div v-for="(s, i) in steps" :key="s.title" v-reveal="i * 120" class="p-10 rounded-[28px] bg-[#fdfaf7] border border-neutral-200">
          <div class="flex items-center justify-between mb-8">
            <Icon :icon="s.icon" class="text-3xl" />
            <span class="text-5xl font-black text-neutral-200">0{{ i + 1 }}</span>
          </div>
          <h3 class="text-2xl font-black tracking-tight mb-3">{{ s.title }}</h3>
          <p class="text-sm text-neutral-600 leading-relaxed">{{ s.desc }}</p>
        </div>
      </div>
    </section>

    <!-- 精選方案 -->
    <section class="py-20 md:py-32 px-5 md:px-12 bg-[#ede4dc]">
      <div v-reveal class="mb-14 md:mb-20">
        <span class="utility-label text-neutral-500">熱門方案</span>
        <h2 class="text-4xl md:text-5xl font-black uppercase tracking-tighter mt-4">精選方案比價</h2>
      </div>
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
        <RouterLink v-for="(p, i) in featured" :key="p.id" v-reveal="i * 150" :to="`/compare/${p.categoryId}`" class="group block" :class="i % 2 ? 'lg:translate-y-24' : ''">
          <div class="relative aspect-[16/9] overflow-hidden rounded-2xl bg-neutral-200">
            <img :src="catOf(p.categoryId).image" :alt="catOf(p.categoryId).name" class="w-full h-full object-cover grayscale-reveal" />
            <div class="absolute inset-0 bg-black/10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-500">
              <div class="w-24 h-24 bg-white/90 backdrop-blur rounded-full flex items-center justify-center">
                <span class="text-[10px] tracking-widest">查看比較</span>
              </div>
            </div>
          </div>
          <div class="mt-8 flex justify-between items-end gap-4">
            <div>
              <span class="utility-label text-neutral-500">{{ catOf(p.categoryId).name }}・{{ p.company.name }}</span>
              <h3 class="text-3xl font-black tracking-tighter mt-2">{{ p.name }}</h3>
              <div class="flex flex-wrap gap-x-3 gap-y-1 mt-3 text-neutral-500 text-xs tracking-widest">
                <span v-for="(c, k) in catOf(p.categoryId).coverages.filter((c) => p.coverages[c.key]).slice(0, 3)" :key="c.key">{{ k ? '• ' : '' }}{{ c.label }}</span>
              </div>
            </div>
            <div class="text-right shrink-0">
              <div class="text-2xl font-bold">{{ money(p.premium.amount) }}</div>
              <div class="text-xs text-neutral-500">{{ PERIOD_LABEL[catOf(p.categoryId).premiumPeriod] }}起</div>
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
        <p class="text-lg text-neutral-600 font-light mb-12 leading-relaxed">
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
