<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Icon } from '@iconify/vue'
import MockDataBanner from '@/components/layout/MockDataBanner.vue'
import ConditionSummary from '@/components/ui/ConditionSummary.vue'
import CompareFilters from '@/components/compare/CompareFilters.vue'
import CompareTable from '@/components/compare/CompareTable.vue'
import { useCategoryData } from '@/composables/useCategoryData'
import { useCompareStore } from '@/stores/compare'
import { useAuthStore } from '@/stores/auth'
import { useLibraryStore } from '@/stores/library'
import { filterPlans, sortPlans, emptyFilters, SORT_OPTIONS } from '@/logic/filterSort'
import { REPORT_PRICE } from '@/config'

const route = useRoute()
const router = useRouter()
const categoryId = computed(() => route.params.category)
const { category, plans, conditions, hasConditions, unlocked, periodLabel, scores, loading } = useCategoryData(categoryId)

const compareStore = useCompareStore()
const auth = useAuthStore()
const lib = useLibraryStore()

const state = computed(() => compareStore.ensure(categoryId.value, conditions.value))
const scoreMap = computed(() => Object.fromEntries(Object.entries(scores.value).map(([id, s]) => [id, s.score])))
const results = computed(() => sortPlans(filterPlans(plans.value, state.value.filters), state.value.sort, scoreMap.value))
const companiesInCategory = computed(() => [...new Set(plans.value.map((p) => p.companyId))])

const drawer = ref(false)
const saveDialog = ref(false)
const saveName = ref('')
const toast = ref('')

function toggleSelect(id) {
  const s = state.value.selected
  const i = s.indexOf(id)
  if (i >= 0) s.splice(i, 1)
  else if (s.length < 4) s.push(id)
}

function clearFilters() {
  Object.assign(state.value.filters, emptyFilters())
}

function goDecision() {
  router.push({ path: `/decision/${categoryId.value}`, query: { plans: state.value.selected.join(',') } })
}

function openSave() {
  if (!auth.user) {
    router.push({ name: 'login', query: { redirect: `${route.path}?save=1`, reason: 'save' } })
    return
  }
  saveName.value = `${category.value?.name || ''}比較 ${new Date().toLocaleDateString('zh-TW')}`
  saveDialog.value = true
}

function confirmSave() {
  lib.saveComparison({ name: saveName.value.trim() || '未命名比較', categoryId: categoryId.value, conditions: conditions.value, state: state.value })
  saveDialog.value = false
  showToast('已儲存到會員中心')
}

function showToast(msg) {
  toast.value = msg
  setTimeout(() => (toast.value = ''), 2600)
}

// 從推薦頁「查看詳細比較」帶入 ?select=planId；登入返回後 ?save=1 自動開啟儲存
onMounted(() => {
  if (route.query.select) compareStore.select(categoryId.value, String(route.query.select))
})
watch(
  () => [route.query.save, category.value, auth.user],
  () => {
    if (route.query.save === '1' && category.value && auth.user) {
      router.replace({ query: { ...route.query, save: undefined } })
      openSave()
    }
  },
  { immediate: true },
)
</script>

<template>
  <div class="pt-28 md:pt-36 pb-24 px-5 md:px-12">
    <div class="max-w-[1440px] mx-auto">
      <template v-if="category">
        <!-- Header -->
        <section class="mb-10">
          <span v-reveal class="utility-label text-neutral-500">智能比價引擎・{{ category.name }}</span>
          <h1 v-reveal="100" class="text-5xl md:text-7xl font-black tracking-tighter mt-5 mb-6">
            比較<span class="italic font-light text-neutral-400">{{ category.name }}方案</span>
          </h1>
          <p v-reveal="200" class="text-lg text-neutral-500 font-light max-w-2xl leading-relaxed">
            保費、保障額度、理賠條件與除外條款都在同一張表。點擊<span class="term-link mx-1 cursor-default">虛線底線</span>的術語可查看白話解釋。
          </p>
        </section>

        <div class="space-y-4 mb-10">
          <MockDataBanner />
          <ConditionSummary v-if="hasConditions" :category="category" :conditions="conditions" />
          <div v-else class="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 md:p-6 rounded-2xl bg-[#fdfaf7] border border-neutral-200">
            <p class="text-sm"><strong>尚未輸入條件</strong>：目前顯示的是基準保費。輸入條件後可取得依您狀況估算的保費與推薦。</p>
            <RouterLink :to="`/quote/${category.id}`" class="btn-luxury shrink-0">輸入條件（約 1 分鐘）</RouterLink>
          </div>
        </div>

        <!-- Toolbar -->
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
          <div class="flex items-center gap-3 flex-wrap">
            <button class="lg:hidden btn-outline !py-2.5 !px-5" @click="drawer = true"><Icon icon="lucide:sliders-horizontal" />篩選</button>
            <span class="text-sm" aria-live="polite">共 <strong class="text-lg">{{ results.length }}</strong> / {{ plans.length }} 個方案符合</span>
          </div>
          <div class="flex items-center gap-3 flex-wrap">
            <label class="flex items-center gap-2 text-sm">
              <span class="text-neutral-500 shrink-0">排序</span>
              <select v-model="state.sort" class="input-field !py-2.5 !px-3 text-sm !w-auto" aria-label="排序方式">
                <option v-for="o in SORT_OPTIONS" :key="o.id" :value="o.id">{{ o.label }}</option>
              </select>
            </label>
            <label class="flex items-center gap-2 text-sm cursor-pointer">
              <input v-model="state.diffOnly" type="checkbox" class="custom-checkbox" />只顯示差異
            </label>
            <button class="btn-outline !py-2.5 !px-5" @click="openSave"><Icon icon="lucide:bookmark-plus" />儲存比較結果</button>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-8 items-start">
          <!-- 桌機側欄篩選 -->
          <aside class="hidden lg:block sticky top-28 p-6 rounded-[24px] bg-[#fdfaf7] border border-neutral-200">
            <CompareFilters :filters="state.filters" :category="category" :period-label="periodLabel" :available-companies="companiesInCategory" />
          </aside>

          <div class="min-w-0">
            <div v-if="loading" class="py-24 text-center text-neutral-400">載入方案中…</div>
            <div v-else-if="results.length === 0" class="py-20 text-center rounded-[24px] bg-[#fdfaf7] border border-neutral-200">
              <Icon icon="lucide:search-x" class="text-5xl mx-auto mb-4 text-neutral-400" />
              <p class="text-lg font-bold mb-6">沒有符合條件的方案</p>
              <button class="btn-luxury" @click="clearFilters">清除篩選</button>
            </div>
            <CompareTable
              v-else
              :plans="results"
              :category="category"
              :period-label="periodLabel"
              :unlocked="unlocked"
              :scores="hasConditions ? scores : {}"
              :selected="state.selected"
              :diff-only="state.diffOnly"
              @toggle-select="toggleSelect"
            />

            <!-- 決策與付費 -->
            <div class="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div class="p-8 rounded-[24px] bg-[#2a2a2a] text-[#f5ede6]">
                <span class="utility-label opacity-60">決策輔助</span>
                <h3 class="text-2xl font-black tracking-tight mt-3 mb-3">還是決定不了？</h3>
                <p class="text-sm opacity-75 mb-6 leading-relaxed">勾選 2–4 個方案，查看保障差異摘要、優缺點分析與事故情境理賠試算。</p>
                <button class="btn-luxury !bg-[#f5ede6] !text-[#2a2a2a]" :disabled="state.selected.length < 2" @click="goDecision">
                  協助我決定（已選 {{ state.selected.length }}）<Icon icon="lucide:arrow-right" />
                </button>
                <p v-if="state.selected.length < 2" class="text-xs opacity-60 mt-3">請在表格中至少勾選 2 個方案</p>
              </div>
              <div class="p-8 rounded-[24px] border border-neutral-300 bg-[#fdfaf7]">
                <span class="utility-label text-neutral-400">{{ unlocked ? '已解鎖' : '完整報告' }}</span>
                <template v-if="unlocked">
                  <h3 class="text-2xl font-black tracking-tight mt-3 mb-3">您已擁有{{ category.name }}完整報告</h3>
                  <p class="text-sm text-neutral-600 mb-6">表格中的理賠條件、除外條款已完整顯示。</p>
                  <RouterLink to="/member?tab=reports" class="btn-outline">前往我的報告</RouterLink>
                </template>
                <template v-else>
                  <h3 class="text-2xl font-black tracking-tight mt-3 mb-3">解鎖完整理賠條件與除外條款</h3>
                  <p class="text-sm text-neutral-600 mb-6">NT${{ REPORT_PRICE }} 一次付費，無訂閱、無其他費用。</p>
                  <div class="flex flex-wrap gap-3">
                    <RouterLink :to="{ path: `/checkout/${category.id}`, query: { from: route.fullPath } }" class="btn-luxury">了解完整報告</RouterLink>
                    <RouterLink :to="`/recommend/${category.id}`" class="btn-outline">查看推薦</RouterLink>
                  </div>
                </template>
              </div>
            </div>
          </div>
        </div>
      </template>
    </div>

    <!-- 手機篩選抽屜 -->
    <Transition enter-active-class="transition duration-300" enter-from-class="opacity-0" leave-active-class="transition duration-200" leave-to-class="opacity-0">
      <div v-if="drawer && category" class="fixed inset-0 z-[55] bg-black/40 lg:hidden" @click.self="drawer = false">
        <div class="absolute bottom-0 left-0 right-0 max-h-[85vh] overflow-y-auto bg-[#f5ede6] rounded-t-[28px] p-6">
          <CompareFilters :filters="state.filters" :category="category" :period-label="periodLabel" :available-companies="companiesInCategory" />
          <button class="btn-luxury w-full mt-8 !py-4" @click="drawer = false">查看 {{ results.length }} 個方案</button>
        </div>
      </div>
    </Transition>

    <!-- 儲存比較 -->
    <div v-if="saveDialog" class="fixed inset-0 z-[60] bg-black/40 flex items-center justify-center p-5" @click.self="saveDialog = false">
      <form class="bg-[#fdfaf7] rounded-[28px] p-8 w-full max-w-md" role="dialog" aria-label="儲存比較結果" @submit.prevent="confirmSave">
        <h3 class="text-2xl font-black tracking-tight mb-2">儲存比較結果</h3>
        <p class="text-sm text-neutral-500 mb-6">會保存您的條件、篩選、排序與勾選的方案。</p>
        <label class="utility-label block mb-2" for="save-name">名稱</label>
        <input id="save-name" v-model="saveName" class="input-field mb-8" maxlength="40" />
        <div class="flex justify-end gap-3">
          <button type="button" class="btn-outline" @click="saveDialog = false">取消</button>
          <button type="submit" class="btn-luxury">儲存</button>
        </div>
      </form>
    </div>

    <Transition enter-active-class="transition duration-300" enter-from-class="opacity-0 translate-y-3" leave-active-class="transition duration-300" leave-to-class="opacity-0">
      <div v-if="toast" class="fixed bottom-28 left-1/2 -translate-x-1/2 z-[70] bg-[#2a2a2a] text-[#f5ede6] px-6 py-3 rounded-full text-sm shadow-2xl" role="status">
        {{ toast }} <RouterLink to="/member" class="underline ml-2">查看</RouterLink>
      </div>
    </Transition>
  </div>
</template>
