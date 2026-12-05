<script setup>
const groups = [
  {
    title: '方案類別',
    links: [
      { label: '汽車險', to: '/compare/car' },
      { label: '機車險', to: '/compare/scooter' },
      { label: '旅平險', to: '/compare/travel' },
      { label: '住宅火險', to: '/compare/fire' },
      { label: '醫療險', to: '/compare/health' },
      { label: '壽險', to: '/compare/life' },
    ],
  },
  {
    title: '客戶服務',
    links: [
      { label: '保險知識庫', to: '/glossary' },
      { label: '會員中心', to: '/member' },
      { label: '完整報告說明', to: '/checkout/car' },
    ],
  },
  {
    title: '關於我們',
    links: [
      { label: '資料來源說明', to: '/data-sources' },
      { label: '服務條款', to: '/data-sources#terms' },
      { label: '隱私政策', to: '/data-sources#privacy' },
    ],
  },
]
</script>

<template>
  <footer class="iw-panel iw-themed pt-20 md:pt-32 pb-12 px-5 md:px-12 border-t">
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 mb-16 md:mb-32">
      <div class="lg:col-span-5">
        <h4 class="text-3xl font-black uppercase tracking-tighter mb-8">NTNU INSUREWISE</h4>
        <p class="text-neutral-500 font-light leading-relaxed max-w-md">
          一次輸入條件，並排比較各家保險公司的保費、保障、理賠條件與除外條款，用白話文幫你做出更好的決定。
        </p>
        <p class="mt-6 inline-flex items-center gap-2 text-xs font-bold tracking-wider px-4 py-2 rounded-full border iw-line">
          本網站僅提供比較資訊，不販售保單
        </p>
      </div>
      <div class="lg:col-span-7 grid grid-cols-2 md:grid-cols-3 gap-10">
        <div v-for="g in groups" :key="g.title">
          <h5 class="text-[10px] font-black tracking-[0.4em] uppercase mb-6 border-b-2 iw-line w-fit pb-1">{{ g.title }}</h5>
          <ul class="space-y-4">
            <li v-for="l in g.links" :key="l.label">
              <RouterLink :to="l.to" class="text-xs tracking-widest hover:text-neutral-500 transition-colors">{{ l.label }}</RouterLink>
            </li>
          </ul>
        </div>
      </div>
    </div>
    <div class="pt-10 border-t iw-line flex flex-col md:flex-row gap-4 justify-between md:items-center">
      <span class="text-[10px] tracking-widest text-neutral-500">© 2026 NTNU INSUREWISE 系統分析與設計 POC。所有方案資料為模擬資料。</span>
      <RouterLink to="/data-sources" class="text-[10px] tracking-widest text-neutral-500 hover:opacity-70">資料來源說明</RouterLink>
    </div>
  </footer>
</template>
