import { defineStore } from 'pinia'
import { ref } from 'vue'
import { api } from '@/services/api'
import { useConditionsStore } from './conditions'
import { useCompareStore } from './compare'

// AI 助手（ai-assistant，design D4）：開關、對話紀錄、推薦對話狀態
// 對話只存在記憶體（換頁保留、關閉分頁清除）
const WELCOME = {
  from: 'bot',
  text: '您好，我是 AI 比價助手。不知道怎麼選？告訴我您的需求，我幫您挑出最適合的 3 個方案。也可以問我保險術語。',
  quick: [
    { label: '幫我挑保險', value: 'cmd:start' },
    { label: '什麼是自負額？', text: '什麼是自負額？' },
  ],
  plans: [],
  links: [],
}

export const useAssistantStore = defineStore('assistant', () => {
  const isOpen = ref(false)
  const busy = ref(false)
  const messages = ref([{ ...WELCOME }])
  const flow = ref(null)

  const conditions = useConditionsStore()
  const compare = useCompareStore()

  /**
   * 送出一則訊息
   * @param {{ text?: string, value?: string, label?: string }} input 打字內容或快速回覆
   */
  async function send(input) {
    const text = String(input.text || '').trim()
    const value = input.value || ''
    if (busy.value || (!text && !value)) return
    messages.value.push({ from: 'me', text: input.label || text })
    busy.value = true
    try {
      const res = await api.assistantChat({ text, value, state: flow.value, saved: JSON.parse(JSON.stringify(conditions.byCategory)) })
      flow.value = res.state
      // 對話完成：條件與條件輸入頁共用（沿用上次條件時不覆寫）
      if (res.result && !res.result.reused) {
        conditions.set(res.result.categoryId, res.result.conditions)
        compare.resetFromConditions(res.result.categoryId, res.result.conditions)
      }
      messages.value.push(...res.messages.map((m) => ({ from: 'bot', ...m })))
    } catch {
      messages.value.push({ from: 'bot', text: '抱歉，助手暫時無法回覆，請稍後再試。', quick: [], plans: [], links: [] })
    } finally {
      busy.value = false
    }
  }

  /** 開啟助手；startRecommend 時直接開始推薦對話（已在對話中則不重來） */
  function open({ startRecommend = false } = {}) {
    isOpen.value = true
    if (startRecommend && !flow.value?.active) return send({ value: 'cmd:start', label: '幫我挑保險' })
  }

  function close() {
    isOpen.value = false
  }

  function toggle() {
    isOpen.value ? close() : open()
  }

  return { isOpen, busy, messages, flow, send, open, close, toggle }
})
