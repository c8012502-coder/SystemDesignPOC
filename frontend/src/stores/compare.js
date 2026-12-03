import { defineStore } from 'pinia'
import { ref, watch } from 'vue'
import { load, save } from './persist'
import { emptyFilters } from '@/logic/filterSort'

// 比較頁的篩選、排序、勾選方案，依類別保存（登入返回或重新整理後仍保留）
export const useCompareStore = defineStore('compare', () => {
  const byCategory = ref(load('compare', {}))
  watch(byCategory, (v) => save('compare', v), { deep: true })

  /** 取得類別的比較狀態；不存在時以條件建立預設值 */
  function ensure(categoryId, conditions) {
    if (!byCategory.value[categoryId]) {
      byCategory.value[categoryId] = defaults(conditions)
    }
    return byCategory.value[categoryId]
  }

  function defaults(conditions) {
    return {
      filters: {
        ...emptyFilters(),
        premiumMin: conditions?.budgetMin ?? null,
        premiumMax: conditions?.budgetMax ?? null,
        requiredCoverages: [...(conditions?.requiredCoverages || [])],
      },
      sort: 'score',
      selected: [],
      diffOnly: false,
    }
  }

  /** 條件變更後重設篩選（保留勾選與排序） */
  function resetFromConditions(categoryId, conditions) {
    const prev = byCategory.value[categoryId]
    byCategory.value[categoryId] = { ...defaults(conditions), sort: prev?.sort || 'score', selected: prev?.selected || [] }
  }

  function restore(categoryId, state) {
    byCategory.value[categoryId] = JSON.parse(JSON.stringify(state))
  }

  function select(categoryId, planId) {
    const s = byCategory.value[categoryId]
    if (s && !s.selected.includes(planId) && s.selected.length < 4) s.selected.push(planId)
  }

  return { byCategory, ensure, defaults, resetFromConditions, restore, select }
})
