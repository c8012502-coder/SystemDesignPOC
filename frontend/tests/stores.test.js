import { describe, it, expect, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { nextTick } from 'vue'
import { useConditionsStore } from '@/stores/conditions'
import { useAuthStore } from '@/stores/auth'
import { useEntitlementsStore } from '@/stores/entitlements'
import { useLibraryStore } from '@/stores/library'
import { useCompareStore } from '@/stores/compare'

const flush = () => new Promise((r) => setTimeout(r, 0))

beforeEach(() => {
  localStorage.clear()
  setActivePinia(createPinia())
})

describe('conditions store', () => {
  it('persists conditions across store re-creation (page reload)', async () => {
    const s = useConditionsStore()
    s.set('car', { basics: { driverAge: 30 }, budgetMax: 12000, riskLevel: 'mid' })
    await nextTick()
    setActivePinia(createPinia())
    const reloaded = useConditionsStore()
    expect(reloaded.has('car')).toBe(true)
    expect(reloaded.get('car').budgetMax).toBe(12000)
    expect(reloaded.lastCategory()).toBe('car')
    reloaded.clear('car')
    expect(reloaded.has('car')).toBe(false)
  })
})

describe('compare store', () => {
  it('derives default filters from conditions and caps selection at 4', () => {
    const s = useCompareStore()
    const st = s.ensure('car', { budgetMin: 5000, budgetMax: 15000, requiredCoverages: ['theft'] })
    expect(st.filters).toMatchObject({ premiumMin: 5000, premiumMax: 15000, requiredCoverages: ['theft'] })
    ;['a', 'b', 'c', 'd', 'e'].forEach((id) => s.select('car', id))
    expect(st.selected).toEqual(['a', 'b', 'c', 'd'])
  })
})

describe('auth store', () => {
  it('registers, logs out, rejects wrong password, logs in', async () => {
    const auth = useAuthStore()
    await auth.register('amy@example.com', 'password123', 'Amy')
    expect(auth.displayName).toBe('Amy')
    auth.logout()
    expect(auth.user).toBeNull()
    await expect(auth.login('amy@example.com', 'nope')).rejects.toThrow('電子郵件或密碼錯誤')
    await auth.login('amy@example.com', 'password123')
    expect(auth.user.email).toBe('amy@example.com')
  })
})

describe('entitlements store', () => {
  it('unlocks a category only after purchase, per user', async () => {
    const auth = useAuthStore()
    await auth.register('a@example.com', 'password123')
    const ent = useEntitlementsStore()
    await flush()
    expect(ent.isUnlocked('car')).toBe(false)
    await ent.purchase({ categoryId: 'car', planIds: [], conditionsSnapshot: {}, email: 'a@example.com', method: 'linepay' })
    expect(ent.isUnlocked('car')).toBe(true)
    expect(ent.isUnlocked('travel')).toBe(false)

    auth.logout()
    await flush()
    expect(ent.isUnlocked('car')).toBe(false)
    await auth.register('b@example.com', 'password123')
    await flush()
    expect(ent.isUnlocked('car')).toBe(false)
  })
})

describe('library store', () => {
  it('keeps favorites and saved comparisons separate per user and restorable', async () => {
    const auth = useAuthStore()
    await auth.register('a@example.com', 'password123')
    const lib = useLibraryStore()
    await flush()
    lib.toggleFavorite('car-haiyue-liability', 'car')
    const saved = lib.saveComparison({ name: '我的汽車險', categoryId: 'car', conditions: { budgetMax: 1 }, state: { sort: 'premiumAsc', selected: ['x'] } })
    expect(lib.isFavorite('car-haiyue-liability')).toBe(true)

    await auth.register('b@example.com', 'password123')
    await flush()
    expect(lib.favorites).toHaveLength(0)
    expect(lib.comparisons).toHaveLength(0)

    auth.logout()
    await auth.login('a@example.com', 'password123')
    await flush()
    expect(lib.isFavorite('car-haiyue-liability')).toBe(true)
    expect(lib.comparisons[0]).toMatchObject({ id: saved.id, state: { sort: 'premiumAsc', selected: ['x'] } })
    lib.toggleFavorite('car-haiyue-liability', 'car')
    lib.removeComparison(saved.id)
    expect(lib.favorites).toHaveLength(0)
    expect(lib.comparisons).toHaveLength(0)
  })
})
