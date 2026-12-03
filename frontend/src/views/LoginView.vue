<script setup>
import { computed, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Icon } from '@iconify/vue'
import { useAuthStore } from '@/stores/auth'
import { isEmail } from '@/logic/validate'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const mode = ref('login')
const form = reactive({ email: '', password: '', name: '' })
const error = ref('')
const busy = ref(false)

const REASONS = { checkout: '購買報告前請先登入', save: '登入後即可儲存比較結果', favorite: '登入後即可收藏方案' }
const reasonText = computed(() => REASONS[route.query.reason] || (route.query.redirect ? '此頁面需要登入' : ''))

async function submit() {
  error.value = ''
  if (!isEmail(form.email)) return (error.value = '請輸入正確的電子郵件')
  if (form.password.length < 8) return (error.value = '密碼至少需要 8 碼')
  busy.value = true
  try {
    if (mode.value === 'login') await auth.login(form.email, form.password)
    else await auth.register(form.email, form.password, form.name)
    router.replace(String(route.query.redirect || '/member'))
  } catch (e) {
    error.value = e.message
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="pt-32 md:pt-40 pb-32 px-5 md:px-12 max-w-md mx-auto">
    <span class="utility-label text-neutral-500">會員中心</span>
    <h1 class="text-5xl font-black tracking-tighter mt-4 mb-4">{{ mode === 'login' ? '登入' : '註冊' }}</h1>
    <p v-if="reasonText" class="text-sm text-neutral-600 mb-6">{{ reasonText }}。</p>

    <div class="flex items-start gap-3 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs mb-8" role="note">
      <Icon icon="lucide:flask-conical" class="text-base shrink-0" />
      <span>示範登入：帳號只存在您目前的瀏覽器，不會傳送到任何伺服器。請勿使用真實密碼。</span>
    </div>

    <div class="flex gap-2 mb-8" role="tablist">
      <button role="tab" :aria-selected="mode === 'login'" class="finfo-filter-pill flex-1" :class="{ active: mode === 'login' }" @click="mode = 'login'; error = ''">登入</button>
      <button role="tab" :aria-selected="mode === 'register'" class="finfo-filter-pill flex-1" :class="{ active: mode === 'register' }" @click="mode = 'register'; error = ''">註冊新帳號</button>
    </div>

    <form class="space-y-5" novalidate @submit.prevent="submit">
      <div v-if="mode === 'register'">
        <label for="name" class="utility-label block mb-2">暱稱（選填）</label>
        <input id="name" v-model="form.name" class="input-field" autocomplete="nickname" />
      </div>
      <div>
        <label for="email" class="utility-label block mb-2">電子郵件</label>
        <input id="email" v-model="form.email" type="email" class="input-field" autocomplete="email" placeholder="name@example.com" />
      </div>
      <div>
        <label for="pw" class="utility-label block mb-2">密碼（至少 8 碼）</label>
        <input id="pw" v-model="form.password" type="password" class="input-field" :autocomplete="mode === 'login' ? 'current-password' : 'new-password'" />
      </div>
      <p v-if="error" class="p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800" role="alert">{{ error }}</p>
      <button type="submit" class="btn-luxury w-full !py-4" :disabled="busy">{{ mode === 'login' ? '登入' : '註冊並登入' }}</button>
    </form>
  </div>
</template>
