import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { api } from '@/services/api'
import { load, save, remove } from './persist'

// 示範登入：帳號存在本機瀏覽器，密碼以 SHA-256 雜湊保存（不具真實安全性）
export const useAuthStore = defineStore('auth', () => {
  const user = ref(load('session', null))

  const displayName = computed(() => user.value?.name || user.value?.email?.split('@')[0] || '')

  async function register(email, password, name) {
    user.value = await api.register({ email, password, name })
    save('session', user.value)
    return user.value
  }

  async function login(email, password) {
    user.value = await api.login({ email, password })
    save('session', user.value)
    return user.value
  }

  function logout() {
    user.value = null
    remove('session')
  }

  return { user, displayName, register, login, logout }
})
