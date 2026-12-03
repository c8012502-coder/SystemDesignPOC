import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { api } from '@/services/api'

// 共用的靜態資料快取（類別、術語）與術語說明視窗狀態
export const useCatalogStore = defineStore('catalog', () => {
  const categories = ref([])
  const terms = ref([])
  const activeTermId = ref(null)
  let loading = null

  function loadAll() {
    loading ??= Promise.all([api.getCategories(), api.getTerms()]).then(([c, t]) => {
      categories.value = c
      terms.value = t
    })
    return loading
  }

  const categoryById = computed(() => Object.fromEntries(categories.value.map((c) => [c.id, c])))
  const termById = computed(() => Object.fromEntries(terms.value.map((t) => [t.id, t])))
  const activeTerm = computed(() => termById.value[activeTermId.value] || null)

  const openTerm = (id) => (activeTermId.value = id)
  const closeTerm = () => (activeTermId.value = null)

  return { categories, terms, loadAll, categoryById, termById, activeTerm, openTerm, closeTerm }
})
