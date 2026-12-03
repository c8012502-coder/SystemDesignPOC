<script setup>
import { computed, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Icon } from '@iconify/vue'
import FreeVsPaid from '@/components/ui/FreeVsPaid.vue'
import { useCategoryData } from '@/composables/useCategoryData'
import { useAuthStore } from '@/stores/auth'
import { useEntitlementsStore } from '@/stores/entitlements'
import { useCompareStore } from '@/stores/compare'
import { REPORT_PRICE, PAYMENT_METHODS, FAIL_CARD } from '@/config'
import { isEmail } from '@/logic/validate'
import { dateTW } from '@/logic/format'

const route = useRoute()
const router = useRouter()
const categoryId = computed(() => route.params.category)
const { category, plans, conditions } = useCategoryData(categoryId)
const auth = useAuthStore()
const ent = useEntitlementsStore()
const compareStore = useCompareStore()

const owned = computed(() => ent.orderFor(categoryId.value))
const preview = ref(false)

// 報告涵蓋的方案：決策頁帶入 > 比較頁勾選 > 該類別全部方案
const planIds = computed(() => {
  const fromQuery = String(route.query.plans || '').split(',').filter(Boolean)
  if (fromQuery.length) return fromQuery
  const sel = compareStore.byCategory[categoryId.value]?.selected || []
  return sel.length ? [...sel] : plans.value.map((p) => p.id)
})
const planNames = computed(() => plans.value.filter((p) => planIds.value.includes(p.id)).map((p) => `${p.company.shortName}・${p.name}`))

const form = reactive({ email: auth.user?.email || '', method: 'card', cardNumber: '', expiry: '', cvc: '', agree: false })
const processing = ref(false)
const payError = ref('')

const cardOk = computed(() => form.method !== 'card' || (form.cardNumber.replace(/\D/g, '').length === 16 && /^\d{2}\/\d{2}$/.test(form.expiry) && /^\d{3}$/.test(form.cvc)))
const canPay = computed(() => isEmail(form.email) && cardOk.value && form.agree && !processing.value)

function formatCard() {
  form.cardNumber = form.cardNumber.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1-')
}
function formatExpiry() {
  const d = form.expiry.replace(/\D/g, '').slice(0, 4)
  form.expiry = d.length > 2 ? d.slice(0, 2) + '/' + d.slice(2) : d
}

async function pay() {
  if (!canPay.value) return
  processing.value = true
  payError.value = ''
  try {
    const order = await ent.purchase({
      categoryId: categoryId.value,
      planIds: planIds.value,
      conditionsSnapshot: conditions.value || null,
      email: form.email.trim(),
      method: form.method,
      cardNumber: form.cardNumber,
    })
    router.push({ name: 'checkout-success', params: { orderId: order.id }, query: { from: route.query.from } })
  } catch (e) {
    payError.value = e.message
  } finally {
    processing.value = false
  }
}

const loginLink = computed(() => ({ name: 'login', query: { redirect: route.fullPath, reason: 'checkout' } }))
</script>

<template>
  <div class="pt-28 md:pt-32 pb-32 md:pb-40 px-5 md:px-12 max-w-[1440px] mx-auto w-full">
    <template v-if="category">
      <div class="mb-12 md:mb-16">
        <span v-reveal class="utility-label text-neutral-500">{{ category.name }}・完整比較報告</span>
        <h1 v-reveal="100" class="hero-text font-black mt-4">
          解鎖您的<br />
          <span class="italic font-light text-neutral-500">完整比較報告</span>
        </h1>
        <p v-reveal="200" class="mt-6 text-lg md:text-xl text-neutral-500 font-light max-w-2xl">
          免費版已能完成大部分比較。若需要完整條款與全部試算來做最後決定，再考慮購買即可。
        </p>
      </div>

      <!-- 已擁有 -->
      <div v-if="owned" class="p-8 md:p-12 rounded-[32px] bg-[#2a2a2a] text-[#f5ede6] flex flex-col md:flex-row md:items-center justify-between gap-6 mb-16">
        <div>
          <div class="flex items-center gap-3 text-2xl md:text-3xl font-black tracking-tight"><Icon icon="lucide:badge-check" />您已擁有此報告</div>
          <p class="opacity-70 mt-2">購買於 {{ dateTW(owned.paidAt) }}（訂單 {{ owned.id }}），{{ category.name }}所有付費內容皆已解鎖，不會重複收費。</p>
        </div>
        <RouterLink :to="`/reports/${owned.id}`" class="btn-luxury !bg-[#f5ede6] !text-[#2a2a2a] !py-4 shrink-0">查看報告 <Icon icon="lucide:arrow-right" /></RouterLink>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-10 gap-10 lg:gap-16">
        <!-- 左：免費 vs 付費、預覽 -->
        <div class="lg:col-span-6 space-y-8">
          <FreeVsPaid />
          <button class="btn-outline w-full !py-4" @click="preview = true"><Icon icon="lucide:eye" />預覽範例報告</button>
        </div>

        <!-- 右：價格與付款 -->
        <div class="lg:col-span-4">
          <div class="policy-card p-7 md:p-10 lg:sticky lg:top-28">
            <div class="aspect-video mb-8 overflow-hidden rounded-2xl bg-neutral-100 group">
              <img :src="category.image" :alt="category.name" class="w-full h-full object-cover grayscale-reveal" />
            </div>
            <span class="utility-label">Report</span>
            <h2 class="text-3xl font-black tracking-tighter mt-2 mb-6">{{ category.name }}完整比較報告</h2>

            <div class="flex justify-between items-end border-t border-neutral-200 pt-6 mb-4">
              <span class="text-sm text-neutral-500">應付金額</span>
              <span class="text-4xl font-black">NT${{ REPORT_PRICE }}</span>
            </div>
            <ul class="space-y-2 text-sm mb-6">
              <li class="flex gap-2"><Icon icon="lucide:check" class="mt-0.5 shrink-0" />一次付費，無訂閱、無自動續扣</li>
              <li class="flex gap-2"><Icon icon="lucide:check" class="mt-0.5 shrink-0" />無其他隱藏費用</li>
              <li class="flex gap-2"><Icon icon="lucide:check" class="mt-0.5 shrink-0" />解鎖{{ category.name }}所有付費內容，永久保存於會員中心</li>
              <li class="flex gap-2 text-neutral-500"><Icon icon="lucide:info" class="mt-0.5 shrink-0" />本網站不販售保單，也不收取任何保費；投保請另向保險公司辦理</li>
            </ul>

            <template v-if="!owned">
              <div v-if="!auth.user" class="pt-6 border-t border-neutral-200">
                <p class="text-sm text-neutral-600 mb-4">購買前請先登入，報告會保存在您的會員中心。</p>
                <RouterLink :to="loginLink" class="btn-luxury w-full !py-4">登入後購買</RouterLink>
              </div>

              <form v-else class="pt-6 border-t border-neutral-200 space-y-5" novalidate @submit.prevent="pay">
                <div class="bg-[#f5ede6] p-4 rounded-xl text-sm">
                  <div class="utility-label mb-2">報告內容</div>
                  <p>{{ category.name }}，共 {{ planIds.length }} 個方案</p>
                  <p class="text-xs text-neutral-500 mt-1 line-clamp-2">{{ planNames.join('、') }}</p>
                </div>
                <div>
                  <label for="email" class="utility-label block mb-2">收據電子郵件</label>
                  <input id="email" v-model="form.email" type="email" class="input-field" :class="{ 'has-error': form.email && !isEmail(form.email) }" placeholder="name@example.com" />
                  <p v-if="form.email && !isEmail(form.email)" class="text-xs text-red-700 mt-1">請輸入正確的電子郵件</p>
                </div>
                <fieldset>
                  <legend class="utility-label mb-2">付款方式（模擬）</legend>
                  <div class="grid grid-cols-3 gap-2">
                    <label v-for="m in PAYMENT_METHODS" :key="m.id" class="cursor-pointer p-3 rounded-xl border text-center text-xs font-bold transition-all" :class="form.method === m.id ? 'border-[#2a2a2a] bg-[#2a2a2a] text-[#f5ede6]' : 'border-neutral-300'">
                      <input v-model="form.method" type="radio" name="method" :value="m.id" class="sr-only" />
                      <Icon :icon="m.icon" class="text-xl mx-auto mb-1" />{{ m.label }}
                    </label>
                  </div>
                </fieldset>
                <div v-if="form.method === 'card'" class="space-y-3">
                  <input v-model="form.cardNumber" inputmode="numeric" class="input-field" placeholder="卡號 4242-4242-4242-4242" aria-label="卡號" @input="formatCard" />
                  <div class="grid grid-cols-2 gap-3">
                    <input v-model="form.expiry" inputmode="numeric" class="input-field" placeholder="MM/YY" aria-label="有效期限" @input="formatExpiry" />
                    <input v-model="form.cvc" inputmode="numeric" maxlength="3" class="input-field" placeholder="CVC" aria-label="安全碼" />
                  </div>
                  <p class="text-[11px] text-neutral-500">示範用：任意 16 碼卡號皆可成功；{{ FAIL_CARD.replace(/(\d{4})(?=\d)/g, '$1-') }} 會模擬付款失敗。</p>
                </div>
                <label class="flex items-start gap-3 text-sm text-neutral-600 cursor-pointer">
                  <input v-model="form.agree" type="checkbox" class="custom-checkbox mt-0.5" />
                  <span>我已閱讀並同意<RouterLink to="/data-sources#terms" class="underline text-neutral-900">服務條款</RouterLink>與<RouterLink to="/data-sources#privacy" class="underline text-neutral-900">隱私政策</RouterLink>，了解本報告為比較資訊、非保險契約。</span>
                </label>
                <p v-if="payError" class="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800" role="alert">{{ payError }}</p>
                <button type="submit" class="btn-luxury w-full !py-4" :disabled="!canPay">
                  <template v-if="processing"><Icon icon="lucide:loader-circle" class="animate-spin" />付款處理中…</template>
                  <template v-else>確認付款 NT${{ REPORT_PRICE }} <Icon icon="lucide:arrow-right" /></template>
                </button>
              </form>
            </template>
            <RouterLink v-if="route.query.from" :to="String(route.query.from)" class="mt-4 block text-center text-xs underline underline-offset-4 text-neutral-500">返回上一頁</RouterLink>
          </div>
        </div>
      </div>
    </template>

    <!-- 範例報告預覽 -->
    <div v-if="preview && category" class="fixed inset-0 z-[60] bg-black/40 flex items-center justify-center p-4" @click.self="preview = false">
      <div class="bg-white rounded-[28px] w-full max-w-2xl max-h-[85vh] overflow-y-auto p-7 md:p-10" role="dialog" aria-label="範例報告預覽">
        <div class="flex justify-between items-start mb-6">
          <div>
            <span class="utility-label text-neutral-400">範例報告預覽</span>
            <h3 class="text-2xl font-black tracking-tight mt-2">{{ category.name }}完整比較報告</h3>
          </div>
          <button class="w-10 h-10 rounded-full border border-neutral-300 grid place-items-center" aria-label="關閉" @click="preview = false"><Icon icon="lucide:x" /></button>
        </div>
        <div class="space-y-5 text-sm">
          <div class="p-4 rounded-xl bg-[#f5ede6]"><strong>1. 您的條件摘要</strong><p class="text-neutral-600 mt-1">駕駛人年齡、預算、必要保障、生活型態與風險偏好…</p></div>
          <div class="p-4 rounded-xl bg-[#f5ede6]"><strong>2. 完整比較表</strong><p class="text-neutral-600 mt-1">保費、保額、自負額、平均理賠天數、完整理賠條件與完整除外條款…</p></div>
          <div class="relative">
            <div class="locked-blur space-y-5">
              <div class="p-4 rounded-xl bg-[#f5ede6]"><strong>3. 各方案完整優缺點分析</strong><p class="mt-1">██████ ████████ ██████ ███████████</p></div>
              <div class="p-4 rounded-xl bg-[#f5ede6]"><strong>4. 全部事故情境理賠試算</strong><p class="mt-1">████ ██████████ ████ ███████</p></div>
              <div class="p-4 rounded-xl bg-[#f5ede6]"><strong>5. 資料來源與更新日期</strong><p class="mt-1">███████ ████████ ██████</p></div>
            </div>
            <div class="absolute inset-0 grid place-items-center"><span class="bg-[#2a2a2a] text-[#f5ede6] px-4 py-2 rounded-full text-xs font-black tracking-widest inline-flex items-center gap-2"><Icon icon="lucide:lock" />購買後解鎖</span></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
