import { computed, ref, watch } from 'vue'
import { api } from '@/services/api'
import { useConditionsStore } from '@/stores/conditions'
import { useEntitlementsStore } from '@/stores/entitlements'
import { LIFESTYLE_OPTIONS, PERIOD_LABEL } from '@/services/mock/categories'
import { scoreAll } from '@/logic/recommend'

/**
 * 比較、推薦、決策輔助、報告頁共用：載入類別、依條件估算保費的方案、推薦分數、解鎖狀態
 * @param {import('vue').Ref<string>} categoryIdRef
 * @param {{ conditionsOverride?: import('vue').Ref<object|null> }} opts 報告頁使用購買當時的條件快照
 */
export function useCategoryData(categoryIdRef, opts = {}) {
  const condStore = useConditionsStore()
  const ent = useEntitlementsStore()

  const category = ref(null)
  const plans = ref([])
  const loading = ref(true)
  const error = ref(null)

  const conditions = computed(() => opts.conditionsOverride?.value ?? condStore.get(categoryIdRef.value))
  const hasConditions = computed(() => !!conditions.value?.completed || !!opts.conditionsOverride?.value)
  const unlocked = computed(() => ent.isUnlocked(categoryIdRef.value))
  const periodLabel = computed(() => PERIOD_LABEL[category.value?.premiumPeriod] || '')

  const ctx = computed(() => ({
    coverageLabels: Object.fromEntries((category.value?.coverages || []).map((c) => [c.key, c.label])),
    lifestyleLabels: Object.fromEntries(LIFESTYLE_OPTIONS.map((o) => [o.id, o.label])),
    periodLabel: periodLabel.value + ' ',
  }))

  const scores = computed(() => (plans.value.length ? scoreAll(plans.value, conditions.value || {}, ctx.value) : {}))
  const planById = computed(() => Object.fromEntries(plans.value.map((p) => [p.id, p])))

  async function load() {
    loading.value = true
    error.value = null
    try {
      const [c, p] = await Promise.all([api.getCategory(categoryIdRef.value), api.getPlans(categoryIdRef.value, conditions.value?.basics || null)])
      category.value = c
      plans.value = p
    } catch (e) {
      error.value = e.message
    } finally {
      loading.value = false
    }
  }

  watch([categoryIdRef, () => JSON.stringify(conditions.value?.basics || null)], load, { immediate: true })

  return { category, plans, planById, conditions, hasConditions, unlocked, periodLabel, ctx, scores, loading, error, reload: load }
}
