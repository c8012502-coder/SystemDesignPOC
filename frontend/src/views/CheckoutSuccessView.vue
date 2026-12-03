<script setup>
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { Icon } from '@iconify/vue'
import { api } from '@/services/api'
import { useAuthStore } from '@/stores/auth'
import { categories } from '@/services/mock/categories'
import { dateTimeTW } from '@/logic/format'

const route = useRoute()
const auth = useAuthStore()
const order = ref(null)
const error = ref('')

onMounted(async () => {
  try {
    order.value = await api.getOrder(route.params.orderId, auth.user.id)
  } catch (e) {
    error.value = e.message
  }
})
const catName = (id) => categories.find((c) => c.id === id)?.name
const METHOD = { card: '信用卡', linepay: 'LINE Pay', applepay: 'Apple Pay' }
</script>

<template>
  <div class="pt-32 md:pt-40 pb-32 px-5 md:px-12 max-w-2xl mx-auto">
    <div v-if="error" class="text-center">
      <p class="text-lg font-bold mb-6">{{ error }}</p>
      <RouterLink to="/member" class="btn-luxury">前往會員中心</RouterLink>
    </div>
    <div v-else-if="order" v-reveal class="policy-card p-8 md:p-12 text-center">
      <div class="w-20 h-20 rounded-full bg-[#2a2a2a] text-[#f5ede6] grid place-items-center mx-auto mb-8"><Icon icon="lucide:check" class="text-4xl" /></div>
      <span class="utility-label text-neutral-500">付款成功（模擬）</span>
      <h1 class="text-4xl font-black tracking-tighter mt-3 mb-8">{{ catName(order.categoryId) }}完整報告已解鎖</h1>
      <dl class="text-left bg-[#f5ede6] rounded-2xl p-6 space-y-3 text-sm mb-10">
        <div class="flex justify-between"><dt class="text-neutral-500">訂單編號</dt><dd class="font-bold">{{ order.id }}</dd></div>
        <div class="flex justify-between"><dt class="text-neutral-500">金額</dt><dd class="font-bold">NT${{ order.amount }}</dd></div>
        <div class="flex justify-between"><dt class="text-neutral-500">付款方式</dt><dd>{{ METHOD[order.method] }}</dd></div>
        <div class="flex justify-between"><dt class="text-neutral-500">購買時間</dt><dd>{{ dateTimeTW(order.paidAt) }}</dd></div>
        <div class="flex justify-between"><dt class="text-neutral-500">收據寄送</dt><dd>{{ order.email }}（模擬，不會實際寄出）</dd></div>
      </dl>
      <div class="flex flex-col sm:flex-row gap-4 justify-center">
        <RouterLink :to="`/reports/${order.id}`" class="btn-luxury !py-4">查看報告 <Icon icon="lucide:arrow-right" /></RouterLink>
        <RouterLink :to="route.query.from ? String(route.query.from) : `/compare/${order.categoryId}`" class="btn-outline !py-4">返回比較頁</RouterLink>
      </div>
    </div>
  </div>
</template>
