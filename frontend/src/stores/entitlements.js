import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { api } from '@/services/api'
import { useAuthStore } from './auth'

// 付費權限：由目前使用者的訂單推得已解鎖的類別（report-purchase、design D7）
export const useEntitlementsStore = defineStore('entitlements', () => {
  const auth = useAuthStore()
  const orders = ref([])

  async function refresh() {
    orders.value = auth.user ? await api.getOrders(auth.user.id) : []
  }

  watch(() => auth.user?.id, refresh, { immediate: true })

  const unlockedCategories = computed(() => new Set(orders.value.map((o) => o.categoryId)))
  const isUnlocked = (categoryId) => unlockedCategories.value.has(categoryId)
  const orderFor = (categoryId) => [...orders.value].reverse().find((o) => o.categoryId === categoryId) || null

  async function purchase(payload) {
    const order = await api.createOrder({ ...payload, userId: auth.user.id })
    orders.value = [...orders.value, order]
    return order
  }

  return { orders, refresh, isUnlocked, orderFor, purchase }
})
