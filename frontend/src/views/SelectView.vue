<script setup>
import { Icon } from '@iconify/vue'
import { categories } from '@/services/mock/categories'
import { useConditionsStore } from '@/stores/conditions'

const cond = useConditionsStore()
</script>

<template>
  <div class="pt-24">
    <div class="px-5 md:px-12 py-8">
      <nav class="flex items-center gap-3 text-[10px] font-black tracking-[0.2em] text-neutral-400 mb-10 md:mb-12" aria-label="麵包屑">
        <RouterLink to="/" class="hover:text-neutral-900">首頁</RouterLink>
        <span class="opacity-40">&gt;</span>
        <span class="text-neutral-900">保險選擇</span>
      </nav>
      <div class="flex flex-col lg:flex-row justify-between lg:items-end gap-8 mb-12 md:mb-16">
        <h1 v-reveal class="hero-text font-black uppercase">
          選擇您要比較的<br />
          <span class="italic font-light text-neutral-500">保險類別</span>
        </h1>
        <p v-reveal="150" class="max-w-md text-neutral-600 leading-relaxed">
          選好類別後，只要三個簡單步驟輸入條件，系統就會產生各家保險公司的比較結果。
        </p>
      </div>
    </div>

    <section class="px-5 md:px-12 pb-20 md:pb-32">
      <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 md:gap-8">
        <div v-for="(c, i) in categories" :key="c.id" v-reveal="i * 100" class="selection-card group p-8 md:p-10 rounded-[32px] flex flex-col">
          <div class="aspect-[4/3] overflow-hidden rounded-2xl bg-neutral-200 mb-8">
            <img :src="c.image" :alt="c.name" class="w-full h-full object-cover grayscale-reveal" />
          </div>
          <div class="flex justify-between items-start mb-5">
            <div>
              <span class="utility-label text-neutral-400 mb-2 block">{{ c.tagline }}</span>
              <h2 class="text-3xl md:text-4xl font-black tracking-tighter">{{ c.name }}</h2>
            </div>
            <Icon :icon="c.icon" class="text-3xl" />
          </div>
          <p class="text-sm font-light leading-relaxed mb-6 opacity-75 group-hover:opacity-100">{{ c.description }}</p>
          <ul class="space-y-3 mb-10">
            <li v-for="h in c.highlights" :key="h" class="flex items-center gap-3 text-xs font-bold tracking-wider">
              <Icon icon="lucide:check" class="text-lg shrink-0" />{{ h }}
            </li>
          </ul>
          <div class="mt-auto space-y-3">
            <RouterLink
              :to="`/quote/${c.id}`"
              class="w-full py-4 rounded-full border border-current flex items-center justify-center gap-3 text-xs font-black tracking-[0.2em] hover:bg-[#f5ede6] hover:text-[#2a2a2a] transition-all"
            >
              選擇此類別 <span class="triangle-pointer" />
            </RouterLink>
            <RouterLink v-if="cond.has(c.id)" :to="`/compare/${c.id}`" class="block text-center text-xs underline underline-offset-4 opacity-70 hover:opacity-100">
              沿用上次條件，直接看比較結果
            </RouterLink>
          </div>
        </div>
      </div>
    </section>

    <section class="bg-[#ede4dc] py-20 md:py-32 px-5 md:px-12">
      <div class="max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-12 md:gap-20">
        <div v-reveal class="flex-1">
          <span class="utility-label text-neutral-500 mb-4 block">專屬服務</span>
          <h3 class="text-4xl md:text-5xl font-black tracking-tighter mb-8">不確定該選哪種？</h3>
          <p class="text-lg font-light leading-relaxed mb-10 text-neutral-600">
            點右下角的 AI 助手問問看，或直接從最常見的汽車險開始。填完條件後，我們會依您的預算、生活型態與風險偏好推薦方案，並清楚說明推薦原因。
          </p>
          <RouterLink to="/quote/car" class="btn-luxury">從汽車險開始 <Icon icon="lucide:arrow-right" /></RouterLink>
        </div>
        <div v-reveal="200" class="flex-1 w-full rounded-[40px] overflow-hidden shadow-2xl group">
          <img src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=1200" class="w-full h-full object-cover grayscale-reveal" alt="數據分析" />
        </div>
      </div>
    </section>
  </div>
</template>
