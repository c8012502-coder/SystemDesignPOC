<script setup>
import { onMounted, ref } from 'vue'
import { api } from '@/services/api'
import { dateTW } from '@/logic/format'

const sources = ref([])
onMounted(async () => (sources.value = await api.getDataSources()))
</script>

<template>
  <div class="pt-28 md:pt-36 pb-32 px-5 md:px-12 max-w-5xl mx-auto">
    <span class="utility-label text-neutral-500">資料來源說明</span>
    <h1 class="text-5xl md:text-6xl font-black tracking-tighter mt-4 mb-8">保費資料從哪裡來？</h1>

    <div class="p-6 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-sm leading-relaxed mb-12" role="note">
      <strong>原型階段說明：</strong>本網站為「系統分析與設計」課程 POC，所有保險公司名稱、方案、保費與條款皆為<strong>虛構的模擬資料</strong>，不代表任何真實保險商品，請勿作為投保依據。
    </div>

    <section class="mb-14">
      <h2 class="text-2xl font-black tracking-tight mb-6">資料來源類型</h2>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="p-6 rounded-2xl bg-[#fdfaf7] border border-neutral-200"><div class="font-black mb-2">保險公司官網公告</div><p class="text-sm text-neutral-600">各公司公開的商品條款、費率表與說明書。正式版預計每月更新。</p></div>
        <div class="p-6 rounded-2xl bg-[#fdfaf7] border border-neutral-200"><div class="font-black mb-2">主管機關公開資料</div><p class="text-sm text-neutral-600">主管機關與保險相關公會公開的商品資訊與統計資料。</p></div>
        <div class="p-6 rounded-2xl bg-[#fdfaf7] border border-neutral-200"><div class="font-black mb-2">本站估算</div><p class="text-sm text-neutral-600">依您輸入的條件，以基準費率乘上年齡、車價、坪數、旅遊天數等係數估算，標示「估算」，實際保費以保險公司核保為準。</p></div>
        <div class="p-6 rounded-2xl bg-[#fdfaf7] border border-amber-300"><div class="font-black mb-2">模擬資料（目前使用）</div><p class="text-sm text-neutral-600">原型階段使用的虛構資料，用於展示功能與流程。</p></div>
      </div>
    </section>

    <section class="mb-14">
      <h2 class="text-2xl font-black tracking-tight mb-6">各公司資料狀態</h2>
      <div class="compare-table-container">
        <table class="w-full text-sm">
          <thead class="bg-[#ede4dc]">
            <tr><th class="text-left p-4">公司</th><th class="text-left p-4">方案數</th><th class="text-left p-4">來源</th><th class="text-left p-4">最後更新</th></tr>
          </thead>
          <tbody>
            <tr v-for="s in sources" :key="s.company" class="border-t border-neutral-100">
              <td class="p-4 font-bold">{{ s.company }}</td>
              <td class="p-4">{{ s.planCount }}</td>
              <td class="p-4 text-neutral-600">{{ s.sourceName }}</td>
              <td class="p-4">{{ dateTW(s.updatedAt) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section id="terms" class="mb-14 scroll-mt-28">
      <h2 class="text-2xl font-black tracking-tight mb-4">服務條款（摘要）</h2>
      <ul class="list-disc pl-5 space-y-2 text-sm text-neutral-700 leading-relaxed">
        <li>本網站提供保險商品比較資訊，不販售保單、不收取保費，也不代理任何保險公司。</li>
        <li>付費比較報告為一次性數位內容，每類別 NT$99，無訂閱與其他費用。</li>
        <li>比較結果、推薦與理賠試算僅供參考，實際承保內容、保費與理賠以保險公司契約及審核為準。</li>
      </ul>
    </section>

    <section id="privacy" class="scroll-mt-28">
      <h2 class="text-2xl font-black tracking-tight mb-4">隱私政策（摘要）</h2>
      <ul class="list-disc pl-5 space-y-2 text-sm text-neutral-700 leading-relaxed">
        <li>原型階段：您輸入的條件、帳號、收藏與訂單只保存在您自己的瀏覽器（localStorage），不會傳送到任何伺服器。</li>
        <li>密碼以 SHA-256 雜湊後保存，但仍屬示範用途，請勿使用真實密碼。</li>
        <li>清除瀏覽器資料即可刪除所有本站資料。</li>
      </ul>
    </section>
  </div>
</template>
