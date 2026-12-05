<script setup>
// 首頁動畫展示（home-showcase）
// 時序：卡片逐層往上堆疊（0.2–4.0s）＋INSUREWISE 白色筆劃由左至右書寫（0.4–3.2s）
//      → 4.3s 散開、連線、標語逐字 → 5.8s 灰階 → 6.6s 結束，之後滑鼠停留才顯示類別內容
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { Icon } from '@iconify/vue'
import { categories } from '@/services/mock/categories'
import { useMediaQuery } from '@/composables/useMediaQuery'
import { useAssistantStore } from '@/stores/assistant'

const assistant = useAssistantStore()

const TIMELINE = { stack: 30, scatter: 4300, gray: 5800, done: 6600 }
const PHASES = ['idle', 'stacked', 'scatter', 'gray', 'done']

const reduced = useMediaQuery('(prefers-reduced-motion: reduce)')
const wide = useMediaQuery('(min-width: 1024px) and (hover: hover)')
const compact = computed(() => !wide.value)

const phase = ref(reduced.value ? 'done' : 'idle')
const reached = (p) => PHASES.indexOf(phase.value) >= PHASES.indexOf(p)

// 參考設計的堆疊位移與散開位置（依卡片順序）
// 逐層往上堆疊：後進場的卡片疊在上層（z 遞增）且位置略高，每張間隔 0.55s
const STACK = [
  { ox: '-14px', oy: '24px', rot: '-3deg', z: 10, delay: 0.2 },
  { ox: '12px', oy: '12px', rot: '2deg', z: 20, delay: 0.75 },
  { ox: '-8px', oy: '0px', rot: '-1.5deg', z: 30, delay: 1.3 },
  { ox: '14px', oy: '-12px', rot: '2.5deg', z: 40, delay: 1.85 },
  { ox: '0px', oy: '-24px', rot: '0deg', z: 50, delay: 2.4 },
]
// 參考稿的散開值（38–46vw、-28–42vh、縮放 0.75–0.85）會讓卡片超出畫面右側與下方；
// 改為右半部兩欄交錯，1280×720 到 1920×1080 都完整留在畫面內
const SCATTER = [
  { sx: '18vw', sy: '-23vh', scale: 0.55, rot: '-4deg' },
  { sx: '33vw', sy: '-11vh', scale: 0.55, rot: '3deg' },
  { sx: '18vw', sy: '1vh', scale: 0.55, rot: '-2deg' },
  { sx: '33vw', sy: '12vh', scale: 0.55, rot: '4deg' },
  { sx: '18vw', sy: '24vh', scale: 0.55, rot: '-3deg' },
]
// 連線：從中心 (720,450) 到各卡片散開後的中心（viewBox 1440×900，1vw=14.4、1vh=9）
const LINES = ['M720,450 Q800,250 979,243', 'M720,450 Q930,340 1195,351', 'M720,450 Q850,470 979,459', 'M720,450 Q930,580 1195,558', 'M720,450 Q800,670 979,666']

const cards = computed(() =>
  categories
    .filter((c) => c.showcase)
    .sort((a, b) => a.showcase.order - b.showcase.order)
    .map((c, i) => ({
      ...c,
      style: {
        '--i': i,
        '--ox': STACK[i].ox,
        '--oy': STACK[i].oy,
        '--rot': STACK[i].rot,
        '--delay': `${STACK[i].delay}s`,
        '--sx': SCATTER[i].sx,
        '--sy': SCATTER[i].sy,
        '--srot': SCATTER[i].rot,
        '--sscale': SCATTER[i].scale,
        zIndex: STACK[i].z,
      },
    })),
)

// 標語逐字：「保險」兩字為紅色
const TAGLINE = [
  { text: '尊榮 ', red: false },
  { text: '保險', red: true },
  { text: ' 智慧比價', red: false },
]
const CHAR_STEP = 50
const tagline = computed(() => {
  let n = 0
  return TAGLINE.map((seg) => ({ red: seg.red, chars: [...seg.text].map((ch) => ({ ch: ch === ' ' ? ' ' : ch, delay: `${n++ * CHAR_STEP}ms` })) }))
})
const charCount = TAGLINE.reduce((n, s) => n + [...s.text].length, 0)
const fadeDelay = `${charCount * CHAR_STEP + 300}ms`

const timers = []
onMounted(() => {
  if (phase.value === 'done') return
  for (const [p, t] of [['stacked', TIMELINE.stack], ['scatter', TIMELINE.scatter], ['gray', TIMELINE.gray], ['done', TIMELINE.done]]) {
    timers.push(setTimeout(() => (phase.value = p), t))
  }
})
onBeforeUnmount(() => timers.forEach(clearTimeout))

const rootClass = computed(() => ({
  'is-stacked': reached('stacked'),
  'is-scatter': reached('scatter'),
  'is-gray': reached('gray') && !compact.value,
  'is-done': reached('done'),
  'sc-compact': compact.value,
}))
</script>

<template>
  <section class="sc-root sc-dots relative" :class="[rootClass, compact ? 'min-h-[100svh] pt-28 pb-16 px-5 md:px-12 overflow-hidden' : 'h-[100svh] min-h-[720px] overflow-hidden']" data-testid="showcase">
    <!-- 左側（手機為上方）標語 -->
    <div :class="compact ? 'relative z-20' : 'absolute left-12 xl:left-20 top-[calc(50%+40px)] -translate-y-1/2 w-[560px] xl:w-[680px] z-20'">
      <span class="utility-label text-neutral-500 sc-fade">NTNU INSUREWISE・保險比價平台</span>
      <h1 class="sc-chars font-bold leading-[1.15] mt-5 text-4xl sm:text-5xl md:text-6xl xl:text-7xl" aria-label="尊榮保險智慧比價">
        <template v-for="(seg, si) in tagline" :key="si">
          <span v-if="seg.red" class="sc-red" aria-hidden="true">
            <span v-for="(c, ci) in seg.chars" :key="ci" :style="{ transitionDelay: c.delay }">{{ c.ch }}</span>
          </span>
          <template v-else>
            <span v-for="(c, ci) in seg.chars" :key="ci" aria-hidden="true" :style="{ transitionDelay: c.delay }">{{ c.ch }}</span>
          </template>
        </template>
      </h1>
      <p class="mt-8 text-neutral-400 text-lg md:text-xl max-w-md leading-relaxed sc-fade" :style="{ transitionDelay: fadeDelay }">
        透過數據驅動的比價引擎，一次比較汽車、機車、旅平、醫療與壽險，在保障與預算之間找到最精確的方案。
      </p>
      <div class="mt-10 md:mt-12 sc-fade" :style="{ transitionDelay: fadeDelay }">
        <p class="text-base md:text-lg font-bold tracking-wider text-[#fdf8f3]" data-testid="showcase-slogan">不知道怎麼選？<span class="sc-red">AI助手</span>幫你選</p>
        <div class="mt-5 flex flex-wrap items-center gap-x-8 gap-y-4">
          <button
            type="button"
            class="glass-card group inline-flex items-center gap-5 px-8 md:px-10 py-5 !border-red-900/40 hover:!bg-[#dc2626] hover:text-white"
            data-testid="showcase-ask-ai"
            @click="assistant.open({ startRecommend: true })"
          >
            <Icon icon="lucide:bot" class="text-2xl" />
            <span class="text-sm tracking-[0.3em] font-black">問AI助手</span>
            <Icon icon="lucide:chevron-right" class="text-2xl transition-transform duration-500 group-hover:translate-x-2" />
          </button>
          <RouterLink to="/select" class="text-sm text-neutral-400 hover:text-[#fdf8f3] underline underline-offset-8 decoration-white/20 hover:decoration-[#dc2626]" data-testid="showcase-self-compare">或自行比較 →</RouterLink>
        </div>
      </div>
    </div>

    <!-- 動畫區 -->
    <div :class="compact ? 'relative z-10 mt-12' : 'absolute inset-x-0 bottom-0 top-[80px] z-10'">
      <svg v-if="!compact" class="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <path v-for="(d, i) in LINES" :key="i" class="sc-line" :d="d" />
      </svg>

      <div class="sc-stage" :class="compact ? 'relative mx-auto' : 'absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2'">
        <RouterLink
          v-for="c in cards"
          :key="c.id"
          :to="`/quote/${c.id}`"
          class="glass-card sc-card"
          :style="c.style"
          :tabindex="reached('done') ? 0 : -1"
          :aria-label="`${c.name}：${c.description}`"
          :data-category="c.id"
        >
          <img :src="c.showcase.image" :alt="c.name" class="sc-img" />
          <div class="sc-shade absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
          <div class="sc-label absolute bottom-5 left-6 right-6 md:bottom-6 md:left-8 md:right-8 text-left">
            <p class="text-[10px] tracking-[0.4em] font-black sc-red uppercase mb-1">{{ c.showcase.tag }}</p>
            <h2 class="text-lg md:text-3xl font-bold text-white">{{ c.name }}</h2>
            <p class="sc-desc mt-2 text-xs md:text-base text-white/80 leading-relaxed">{{ c.tagline }}・{{ c.highlights.slice(0, 2).join('、') }}</p>
          </div>
        </RouterLink>
      </div>

      <!-- 品牌筆劃文字 -->
      <div class="sc-brand absolute inset-0 flex items-center justify-center pointer-events-none" aria-hidden="true">
        <!-- 白色筆劃由左至右書寫：每個字母描邊的同時，遮罩由左往右展開；寫完後填滿白色 -->
        <svg class="sc-stroke w-[340px] md:w-[600px] h-[120px] md:h-[200px] overflow-visible" viewBox="0 0 400 100">
          <defs>
            <linearGradient id="sc-pen-edge" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stop-color="#fff" />
              <stop offset="0.86" stop-color="#fff" />
              <stop offset="1" stop-color="#000" />
            </linearGradient>
            <mask id="sc-pen" maskUnits="userSpaceOnUse" x="-150" y="-60" width="700" height="220">
              <rect class="sc-pen-rect" x="-150" y="-60" width="700" height="220" fill="url(#sc-pen-edge)" />
            </mask>
          </defs>
          <text x="50%" y="50%" text-anchor="middle" dominant-baseline="middle" class="sc-playfair uppercase" mask="url(#sc-pen)" style="font-size: 60px; letter-spacing: 0.1em">INSUREWISE</text>
        </svg>
      </div>
    </div>

    <!-- 紅色光暈 -->
    <div class="absolute inset-0 flex items-center justify-center pointer-events-none" aria-hidden="true">
      <div class="w-[600px] h-[600px] bg-[#dc2626] rounded-full blur-[250px] opacity-[0.06]" />
    </div>
  </section>
</template>
