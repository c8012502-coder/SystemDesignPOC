<script setup>
// 浮動 AI 助手（site-shell、ai-assistant）：一般問答＋對話式推薦＋提示泡泡
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { Icon } from '@iconify/vue'
import { useAssistantStore } from '@/stores/assistant'
import { useMediaQuery } from '@/composables/useMediaQuery'
import { money } from '@/logic/format'

const HINT_DELAY = { home: 6600, other: 1500 } // 首頁等動畫結束（CategoryShowcase TIMELINE.done）

const assistant = useAssistantStore()
const route = useRoute()
const reduced = useMediaQuery('(prefers-reduced-motion: reduce)')
const input = ref('')
const log = ref(null)
const picked = ref([]) // 多選題（保障項目）目前勾選

const lastIndex = computed(() => assistant.messages.length - 1)
const inFlow = computed(() => !!assistant.flow?.active)

function send() {
  const q = input.value.trim()
  if (!q || assistant.busy) return
  input.value = ''
  assistant.send({ text: q })
}

function quick(q, msg) {
  if (assistant.busy) return
  if (q.multi) {
    const i = picked.value.indexOf(q.value)
    i >= 0 ? picked.value.splice(i, 1) : picked.value.push(q.value)
    return
  }
  if (q.value === 'cov:done') {
    const labels = msg.quick.filter((x) => x.multi && picked.value.includes(x.value)).map((x) => x.label)
    assistant.send({ value: 'cov:' + picked.value.join(','), label: labels.length ? labels.join('、') : '完成' })
    return
  }
  assistant.send({ value: q.value, text: q.text, label: q.label })
}

watch(
  () => assistant.messages.length,
  async () => {
    picked.value = []
    await nextTick()
    log.value?.scrollTo({ top: log.value.scrollHeight, behavior: 'smooth' })
  },
)
watch(
  () => assistant.isOpen,
  async (v) => {
    if (!v) return
    await nextTick()
    log.value?.scrollTo({ top: log.value.scrollHeight })
  },
)

// 提示泡泡：首頁動畫結束後、其他頁 1.5 秒後出現；助手關閉後 1.5 秒再出現；
// 按關閉只在目前頁面隱藏，換頁後會再出現
const hintReady = ref(false)
const hintDismissed = ref(false)
let hintTimer = null
function scheduleHint(delay) {
  clearTimeout(hintTimer)
  hintReady.value = false
  hintTimer = setTimeout(() => (hintReady.value = true), delay)
}
watch(
  () => route.name,
  (name) => {
    hintDismissed.value = false
    scheduleHint(name === 'home' && !reduced.value ? HINT_DELAY.home : HINT_DELAY.other)
  },
  { immediate: true },
)
watch(
  () => assistant.isOpen,
  (v) => (v ? clearTimeout(hintTimer) : scheduleHint(HINT_DELAY.other)),
)
onBeforeUnmount(() => clearTimeout(hintTimer))
const showHint = computed(() => hintReady.value && !hintDismissed.value && !assistant.isOpen)
</script>

<template>
  <div class="fixed bottom-5 right-5 md:bottom-10 md:right-10 z-[60] flex flex-col gap-4 items-end">
    <Transition
      enter-active-class="transition duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
      enter-from-class="opacity-0 translate-y-5"
      leave-active-class="transition duration-300"
      leave-to-class="opacity-0 translate-y-5"
    >
      <div
        v-if="assistant.isOpen"
        class="w-[calc(100vw-2.5rem)] max-w-96 h-[min(36rem,calc(100svh-9rem))] md:h-[min(36rem,calc(100svh-11rem))] bg-white text-[#2a2a2a] rounded-2xl shadow-2xl overflow-hidden flex flex-col"
        role="dialog"
        aria-label="AI 比價助手"
      >
        <div class="p-4 bg-[#2a2a2a] text-[#f5ede6]">
          <div class="flex justify-between items-center">
            <span class="font-bold text-sm tracking-widest">AI 比價助手 <span class="ml-1 text-[9px] px-2 py-0.5 rounded-full bg-white/15">示範</span></span>
            <button aria-label="關閉" @click="assistant.close()"><Icon icon="lucide:x" /></button>
          </div>
          <p class="mt-1 text-[10px] text-[#f5ede6]/60">示範：規則式回覆，資料不會送出到外部</p>
        </div>

        <div ref="log" class="flex-1 p-4 bg-[#faf6f2] text-sm overflow-y-auto space-y-3" aria-live="polite">
          <div v-for="(m, i) in assistant.messages" :key="i" :class="m.from === 'me' ? 'flex justify-end' : ''">
            <div v-if="m.from === 'me'" class="p-3 rounded-xl max-w-[85%] bg-[#2a2a2a] text-[#f5ede6] whitespace-pre-line">{{ m.text }}</div>
            <div v-else class="max-w-[92%]">
              <div class="p-3 rounded-xl bg-white border border-neutral-200 whitespace-pre-line leading-relaxed">{{ m.text }}</div>

              <!-- 對話內推薦方案 -->
              <ol v-if="m.plans?.length" class="mt-2 space-y-2" data-testid="assistant-plans">
                <li v-for="p in m.plans" :key="p.id" class="p-3 rounded-xl bg-white border border-neutral-200">
                  <div class="flex items-start gap-3">
                    <span class="shrink-0 w-6 h-6 rounded-full bg-[#2a2a2a] text-[#f5ede6] text-[11px] font-bold flex items-center justify-center">{{ p.rank }}</span>
                    <div class="min-w-0 flex-1">
                      <p class="text-[10px] text-neutral-500">{{ p.company }}</p>
                      <p class="font-bold text-[13px] leading-snug">{{ p.name }}</p>
                      <p class="mt-1 text-[13px] font-bold">{{ p.periodLabel }} {{ money(p.premium) }}</p>
                      <p v-if="p.reason" class="mt-1 text-[11px] text-neutral-600 leading-relaxed">✓ {{ p.reason }}</p>
                    </div>
                  </div>
                </li>
              </ol>

              <div v-if="m.links?.length" class="mt-2 flex flex-col gap-1.5">
                <RouterLink
                  v-for="l in m.links"
                  :key="l.label"
                  :to="l.to"
                  class="px-3 py-2 rounded-lg bg-white border border-neutral-200 text-xs font-bold hover:border-[#2a2a2a] flex justify-between items-center"
                  @click="assistant.close()"
                  >{{ l.label }}<Icon icon="lucide:arrow-right" />
                </RouterLink>
              </div>

              <!-- 快速回覆：只有最新一則可以點 -->
              <div v-if="m.quick?.length && i === lastIndex" class="mt-2 flex flex-wrap gap-1.5" data-testid="assistant-quick">
                <button
                  v-for="q in m.quick"
                  :key="q.label"
                  type="button"
                  class="px-3 py-1.5 rounded-full border text-xs transition-colors"
                  :class="
                    q.multi && picked.includes(q.value)
                      ? 'bg-[#2a2a2a] text-[#f5ede6] border-[#2a2a2a]'
                      : q.value === 'cmd:cancel'
                        ? 'border-neutral-200 text-neutral-500 hover:border-neutral-400'
                        : 'border-neutral-300 bg-white hover:border-[#2a2a2a]'
                  "
                  :aria-pressed="q.multi ? picked.includes(q.value) : undefined"
                  :disabled="assistant.busy"
                  @click="quick(q, m)"
                >
                  <Icon v-if="q.multi" :icon="picked.includes(q.value) ? 'lucide:check' : 'lucide:plus'" class="inline -mt-0.5" />
                  {{ q.label }}
                </button>
              </div>
            </div>
          </div>
          <div v-if="assistant.busy" class="text-xs text-neutral-400">輸入中…</div>
        </div>

        <form class="p-3 border-t border-neutral-100 bg-white flex gap-2" @submit.prevent="send">
          <input
            v-model="input"
            type="text"
            :placeholder="inFlow ? '也可以直接打字回答…' : '輸入問題…'"
            aria-label="輸入問題"
            class="flex-1 px-3 py-2 bg-neutral-100 rounded-lg outline-none text-xs"
          />
          <button type="submit" class="p-2 bg-[#2a2a2a] text-[#f5ede6] rounded-lg" aria-label="送出" :disabled="assistant.busy"><Icon icon="lucide:send" /></button>
        </form>
      </div>
    </Transition>

    <!-- 提示泡泡 -->
    <Transition enter-active-class="transition duration-500" enter-from-class="opacity-0 translate-y-2" leave-active-class="transition duration-200" leave-to-class="opacity-0">
      <div v-if="showHint" class="relative flex items-center gap-1 pl-4 pr-2 py-2 rounded-full bg-white text-[#2a2a2a] shadow-xl border border-neutral-200" data-testid="assistant-hint">
        <button type="button" class="text-xs md:text-sm font-bold" @click="assistant.open({ startRecommend: true })">
          不知道怎麼選？<span class="text-[#dc2626]">AI助手</span>幫你選
        </button>
        <button type="button" class="p-1 text-neutral-400 hover:text-[#2a2a2a]" aria-label="關閉提示" @click="hintDismissed = true"><Icon icon="lucide:x" /></button>
        <span class="absolute -bottom-1.5 right-7 md:right-9 w-3 h-3 bg-white border-r border-b border-neutral-200 rotate-45" aria-hidden="true" />
      </div>
    </Transition>

    <div class="floating-badge">
      <button
        class="w-16 h-16 md:w-20 md:h-20 iw-accent-fill rounded-full flex flex-col items-center justify-center shadow-2xl hover:scale-110 luxury-ease"
        :aria-expanded="assistant.isOpen"
        aria-label="開啟 AI 助手"
        @click="assistant.toggle()"
      >
        <Icon icon="lucide:bot" class="text-2xl" />
        <span class="text-[8px] tracking-[0.2em] font-black mt-1">AI 助手</span>
      </button>
    </div>
  </div>
</template>
