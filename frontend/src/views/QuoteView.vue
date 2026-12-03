<script setup>
import { computed, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Icon } from '@iconify/vue'
import StepIndicator from '@/components/ui/StepIndicator.vue'
import TermLink from '@/components/ui/TermLink.vue'
import { categories, LIFESTYLE_OPTIONS, RISK_OPTIONS, PERIOD_LABEL } from '@/services/mock/categories'
import { validateBasics, validateBudget, validateStyle } from '@/logic/validate'
import { useConditionsStore } from '@/stores/conditions'
import { useCompareStore } from '@/stores/compare'

const route = useRoute()
const router = useRouter()
const condStore = useConditionsStore()
const compareStore = useCompareStore()

const category = computed(() => categories.find((c) => c.id === route.params.category))
const existing = condStore.get(route.params.category)

const STEPS = ['基本資料', '預算與保障', '生活型態']
const step = ref(0)
const errors = ref({})

const form = reactive({
  basics: { ...Object.fromEntries(category.value.conditionFields.map((f) => [f.key, f.type === 'select' ? f.options[0].value : ''])), ...(existing?.basics || {}) },
  budgetMin: existing?.budgetMin ?? category.value.defaultBudget[0],
  budgetMax: existing?.budgetMax ?? category.value.defaultBudget[1],
  requiredCoverages: [...(existing?.requiredCoverages || [])],
  lifestyle: [...(existing?.lifestyle || [])],
  riskLevel: existing?.riskLevel || '',
})

const periodLabel = computed(() => PERIOD_LABEL[category.value.premiumPeriod])

function toggle(list, value) {
  const i = list.indexOf(value)
  i >= 0 ? list.splice(i, 1) : list.push(value)
}

function validateStep() {
  if (step.value === 0) errors.value = validateBasics(category.value, form.basics)
  if (step.value === 1) errors.value = validateBudget(form)
  if (step.value === 2) errors.value = validateStyle(form)
  return Object.keys(errors.value).length === 0
}

function next() {
  if (!validateStep()) return
  if (step.value < STEPS.length - 1) {
    step.value++
    window.scrollTo({ top: 0, behavior: 'smooth' })
    return
  }
  const data = {
    basics: Object.fromEntries(Object.entries(form.basics).map(([k, v]) => [k, category.value.conditionFields.find((f) => f.key === k)?.type === 'number' ? Number(v) : v])),
    budgetMin: form.budgetMin === '' ? null : Number(form.budgetMin),
    budgetMax: Number(form.budgetMax),
    requiredCoverages: [...form.requiredCoverages],
    lifestyle: [...form.lifestyle],
    riskLevel: form.riskLevel,
  }
  condStore.set(category.value.id, data)
  compareStore.resetFromConditions(category.value.id, data)
  router.push(`/compare/${category.value.id}`)
}

function back() {
  errors.value = {}
  if (step.value > 0) step.value--
  else router.push('/select')
}
</script>

<template>
  <div class="pt-28 md:pt-36 pb-24 px-5 md:px-12 max-w-4xl mx-auto">
    <nav class="flex items-center gap-3 text-[10px] font-black tracking-[0.2em] text-neutral-400 mb-10" aria-label="麵包屑">
      <RouterLink to="/" class="hover:text-neutral-900">首頁</RouterLink><span class="opacity-40">&gt;</span>
      <RouterLink to="/select" class="hover:text-neutral-900">保險選擇</RouterLink><span class="opacity-40">&gt;</span>
      <span class="text-neutral-900">{{ category.name }}條件</span>
    </nav>

    <div class="flex items-center gap-4 mb-4">
      <Icon :icon="category.icon" class="text-3xl" />
      <span class="utility-label text-neutral-500">{{ category.name }}・步驟 {{ step + 1 }} / {{ STEPS.length }}</span>
    </div>
    <h1 class="text-4xl md:text-6xl font-black tracking-tighter mb-10">
      {{ ['告訴我們一些基本資料', '您的預算與想要的保障', '您的生活型態與風險偏好'][step] }}
    </h1>

    <StepIndicator :steps="STEPS" :current="step" class="mb-12" />

    <form class="bg-white/50 backdrop-blur-sm p-6 md:p-10 rounded-[32px] border border-white" novalidate @submit.prevent="next">
      <!-- 步驟一：基本資料 -->
      <div v-if="step === 0" class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div v-for="f in category.conditionFields" :key="f.key">
          <label :for="f.key" class="utility-label block mb-3">{{ f.label }}</label>
          <div class="relative">
            <select v-if="f.type === 'select'" :id="f.key" v-model="form.basics[f.key]" class="input-field" :class="{ 'has-error': errors[f.key] }">
              <option v-for="o in f.options" :key="o.value" :value="o.value">{{ o.label }}</option>
            </select>
            <template v-else>
              <input :id="f.key" v-model="form.basics[f.key]" type="number" inputmode="numeric" :min="f.min" :max="f.max" :placeholder="f.placeholder" class="input-field pr-16" :class="{ 'has-error': errors[f.key] }" :aria-invalid="!!errors[f.key]" />
              <span class="absolute right-5 top-1/2 -translate-y-1/2 text-xs text-neutral-400">{{ f.unit }}</span>
            </template>
          </div>
          <p v-if="errors[f.key]" class="mt-2 text-xs text-red-700" role="alert">{{ errors[f.key] }}</p>
        </div>
      </div>

      <!-- 步驟二：預算與保障 -->
      <div v-else-if="step === 1" class="space-y-10">
        <div>
          <span class="utility-label block mb-3">保費預算（{{ periodLabel }}，新台幣）</span>
          <div class="grid grid-cols-[1fr_auto_1fr] items-start gap-3">
            <div>
              <input v-model="form.budgetMin" type="number" inputmode="numeric" min="0" placeholder="下限（可不填）" aria-label="預算下限" class="input-field" :class="{ 'has-error': errors.budgetMin }" />
              <p v-if="errors.budgetMin" class="mt-2 text-xs text-red-700" role="alert">{{ errors.budgetMin }}</p>
            </div>
            <span class="pt-4 text-neutral-400">—</span>
            <div>
              <input v-model="form.budgetMax" type="number" inputmode="numeric" min="0" placeholder="上限" aria-label="預算上限" class="input-field" :class="{ 'has-error': errors.budgetMax }" />
              <p v-if="errors.budgetMax" class="mt-2 text-xs text-red-700" role="alert">{{ errors.budgetMax }}</p>
            </div>
          </div>
        </div>
        <div>
          <span class="utility-label block mb-2">一定要有的保障（可複選，可不選）</span>
          <p class="text-xs text-neutral-500 mb-4">比較結果會先篩出包含這些保障的方案，之後在比較頁也能調整。</p>
          <div class="flex flex-wrap gap-3">
            <button v-for="c in category.coverages" :key="c.key" type="button" class="chip-check" :class="{ checked: form.requiredCoverages.includes(c.key) }" :aria-pressed="form.requiredCoverages.includes(c.key)" @click="toggle(form.requiredCoverages, c.key)">
              <Icon :icon="form.requiredCoverages.includes(c.key) ? 'lucide:check' : 'lucide:plus'" />{{ c.label }}
            </button>
          </div>
          <p v-if="category.coverages.some((c) => c.term)" class="mt-4 text-xs text-neutral-500">
            看不懂？點擊查看：<template v-for="(c, i) in category.coverages.filter((c) => c.term)" :key="c.key"><span v-if="i">、</span><TermLink :id="c.term" /></template>
          </p>
        </div>
      </div>

      <!-- 步驟三：生活型態與風險 -->
      <div v-else class="space-y-10">
        <div>
          <span class="utility-label block mb-4">生活型態（可複選）</span>
          <div class="flex flex-wrap gap-3">
            <button v-for="o in LIFESTYLE_OPTIONS" :key="o.id" type="button" class="chip-check" :class="{ checked: form.lifestyle.includes(o.id) }" :aria-pressed="form.lifestyle.includes(o.id)" @click="toggle(form.lifestyle, o.id)">
              {{ o.label }}
            </button>
          </div>
        </div>
        <div>
          <span class="utility-label block mb-4">風險偏好</span>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4" role="radiogroup" aria-label="風險偏好">
            <button
              v-for="o in RISK_OPTIONS"
              :key="o.id"
              type="button"
              role="radio"
              :aria-checked="form.riskLevel === o.id"
              class="text-left p-5 rounded-2xl border transition-all"
              :class="form.riskLevel === o.id ? 'bg-[#2a2a2a] text-[#f5ede6] border-[#2a2a2a]' : 'border-neutral-300 hover:border-[#2a2a2a]'"
              @click="form.riskLevel = o.id"
            >
              <div class="font-black text-lg mb-1">{{ o.label }}</div>
              <div class="text-xs opacity-70">{{ o.desc }}</div>
            </button>
          </div>
          <p v-if="errors.riskLevel" class="mt-3 text-xs text-red-700" role="alert">{{ errors.riskLevel }}</p>
        </div>
      </div>

      <div class="flex flex-col-reverse sm:flex-row justify-between gap-4 mt-12 pt-8 border-t border-neutral-200">
        <button type="button" class="btn-outline" @click="back"><Icon icon="lucide:arrow-left" />{{ step === 0 ? '返回類別選擇' : '上一步' }}</button>
        <button type="submit" class="btn-luxury !py-4">
          {{ step === STEPS.length - 1 ? '查看比較結果' : '下一步' }}<Icon icon="lucide:arrow-right" />
        </button>
      </div>
    </form>
  </div>
</template>
