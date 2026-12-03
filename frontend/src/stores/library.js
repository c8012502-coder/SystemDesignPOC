import { defineStore } from 'pinia'
import { ref, watch } from 'vue'
import { api } from '@/services/api'
import { uid } from './persist'
import { useAuthStore } from './auth'

// 會員收藏與已存比較（member-library），依使用者分開保存
export const useLibraryStore = defineStore('library', () => {
  const auth = useAuthStore()
  const comparisons = ref([])
  const favorites = ref([]) // [{ planId, categoryId, addedAt }]

  async function reload() {
    if (!auth.user) {
      comparisons.value = []
      favorites.value = []
      return
    }
    const lib = await api.getLibrary(auth.user.id)
    comparisons.value = lib.comparisons
    favorites.value = lib.favorites
  }

  watch(() => auth.user?.id, reload, { immediate: true })

  function persist() {
    if (auth.user) api.saveLibrary(auth.user.id, { comparisons: comparisons.value, favorites: favorites.value })
  }

  /** @param {{ name, categoryId, conditions, state }} payload */
  function saveComparison(payload) {
    const item = { id: uid('cmp_'), savedAt: new Date().toISOString(), ...JSON.parse(JSON.stringify(payload)) }
    comparisons.value = [item, ...comparisons.value]
    persist()
    return item
  }

  function removeComparison(id) {
    comparisons.value = comparisons.value.filter((c) => c.id !== id)
    persist()
  }

  const isFavorite = (planId) => favorites.value.some((f) => f.planId === planId)

  function toggleFavorite(planId, categoryId) {
    favorites.value = isFavorite(planId)
      ? favorites.value.filter((f) => f.planId !== planId)
      : [{ planId, categoryId, addedAt: new Date().toISOString() }, ...favorites.value]
    persist()
  }

  return { comparisons, favorites, reload, saveComparison, removeComparison, isFavorite, toggleFavorite }
})
