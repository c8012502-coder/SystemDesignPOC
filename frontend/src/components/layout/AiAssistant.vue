<script setup>
import { nextTick, ref } from 'vue'
import { Icon } from '@iconify/vue'
import { assistantReply } from '@/logic/assistant'
import { useCatalogStore } from '@/stores/catalog'

const catalog = useCatalogStore()
const open = ref(false)
const input = ref('')
const log = ref(null)
const messages = ref([{ from: 'bot', text: '我是保險比價小助手（示範功能）。可以問我保險術語、推薦方案或比較方式，例如「什麼是自負額？」', links: [] }])

async function send() {
  const q = input.value.trim()
  if (!q) return
  messages.value.push({ from: 'me', text: q, links: [] })
  input.value = ''
  messages.value.push({ from: 'bot', ...assistantReply(q, catalog.terms) })
  await nextTick()
  log.value?.scrollTo({ top: log.value.scrollHeight, behavior: 'smooth' })
}
</script>

<template>
  <div class="fixed bottom-5 right-5 md:bottom-10 md:right-10 z-40 flex flex-col gap-4 items-end">
    <Transition
      enter-active-class="transition duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
      enter-from-class="opacity-0 translate-y-5"
      leave-active-class="transition duration-300"
      leave-to-class="opacity-0 translate-y-5"
    >
      <div v-if="open" class="w-[calc(100vw-2.5rem)] max-w-80 h-[28rem] bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col" role="dialog" aria-label="AI 比價助手">
        <div class="p-4 bg-[#2a2a2a] text-[#f5ede6] flex justify-between items-center">
          <span class="font-bold text-sm tracking-widest">AI 比價助手 <span class="ml-1 text-[9px] px-2 py-0.5 rounded-full bg-white/15">示範</span></span>
          <button aria-label="關閉" @click="open = false"><Icon icon="lucide:x" /></button>
        </div>
        <div ref="log" class="flex-1 p-4 bg-[#faf6f2] text-sm overflow-y-auto space-y-3">
          <div v-for="(m, i) in messages" :key="i" :class="m.from === 'me' ? 'flex justify-end' : ''">
            <div class="p-3 rounded-xl max-w-[85%] whitespace-pre-line leading-relaxed" :class="m.from === 'me' ? 'bg-[#2a2a2a] text-[#f5ede6]' : 'bg-white border border-neutral-200'">
              {{ m.text }}
              <div v-if="m.links.length" class="mt-2 flex flex-col gap-1">
                <RouterLink v-for="l in m.links" :key="l.label" :to="l.to" class="text-xs font-bold underline underline-offset-4" @click="open = false">{{ l.label }} →</RouterLink>
              </div>
            </div>
          </div>
        </div>
        <form class="p-3 border-t border-neutral-100 bg-white flex gap-2" @submit.prevent="send">
          <input v-model="input" type="text" placeholder="輸入問題…" aria-label="輸入問題" class="flex-1 px-3 py-2 bg-neutral-100 rounded-lg outline-none text-xs" />
          <button type="submit" class="p-2 bg-[#2a2a2a] text-[#f5ede6] rounded-lg" aria-label="送出"><Icon icon="lucide:send" /></button>
        </form>
      </div>
    </Transition>

    <div class="floating-badge">
      <button
        class="w-16 h-16 md:w-20 md:h-20 bg-[#2a2a2a] rounded-full flex flex-col items-center justify-center text-[#f5ede6] shadow-2xl hover:scale-110 luxury-ease"
        :aria-expanded="open"
        aria-label="開啟 AI 助手"
        @click="open = !open"
      >
        <Icon icon="lucide:bot" class="text-2xl" />
        <span class="text-[8px] tracking-[0.2em] font-black mt-1">AI 助手</span>
      </button>
    </div>
  </div>
</template>
