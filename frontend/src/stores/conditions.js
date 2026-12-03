import { defineStore } from 'pinia'
import { ref, watch } from 'vue'
import { load, save } from './persist'

// 使用者輸入的條件，依類別分開保存；跨頁共用並寫入 localStorage（insurance-search）
export const useConditionsStore = defineStore('conditions', () => {
  /** @type {import('vue').Ref<Record<string, object>>} */
  const byCategory = ref(load('conditions', {}))

  watch(byCategory, (v) => save('conditions', v), { deep: true })

  const get = (categoryId) => byCategory.value[categoryId] || null
  const has = (categoryId) => !!byCategory.value[categoryId]?.completed

  function set(categoryId, data) {
    byCategory.value[categoryId] = { ...data, completed: true, updatedAt: new Date().toISOString() }
  }

  function clear(categoryId) {
    delete byCategory.value[categoryId]
  }

  /** 最近一次填寫的類別（導覽列「保險比價」使用） */
  function lastCategory() {
    const entries = Object.entries(byCategory.value).filter(([, v]) => v.completed)
    entries.sort((a, b) => (b[1].updatedAt || '').localeCompare(a[1].updatedAt || ''))
    return entries[0]?.[0] || null
  }

  return { byCategory, get, has, set, clear, lastCategory }
})
