// 資料服務層（design D5）
// 頁面與 store 只透過這裡取得資料。目前讀取 mock/ 與瀏覽器 localStorage，
// 後端完成後把每個函式改成 fetch('/api/...')，函式名稱與回傳格式保持不變。
// 這份函式清單即後端 API 的初稿，見 frontend/README.md。

import { categories } from './mock/categories'
import { companies } from './mock/companies'
import { plans } from './mock/plans'
import { terms } from './mock/terms'
import { scenarios } from './mock/scenarios'
import { estimatePremium, totalCoverage } from '@/logic/premium'
import { load, save, uid } from '@/stores/persist'
import { FAIL_CARD, REPORT_PRICE } from '@/config'

const DELAY = import.meta.env?.MODE === 'test' ? 0 : 120
const wait = (ms = DELAY) => new Promise((r) => setTimeout(r, ms))
const clone = (v) => JSON.parse(JSON.stringify(v))

export class ApiError extends Error {
  constructor(code, message) {
    super(message)
    this.code = code
  }
}

const companyById = Object.fromEntries(companies.map((c) => [c.id, c]))

function decoratePlan(plan, basics) {
  return {
    ...clone(plan),
    company: companyById[plan.companyId],
    premium: estimatePremium(plan, basics),
    totalCoverage: totalCoverage(plan),
  }
}

async function sha256(text) {
  const data = new TextEncoder().encode(text)
  const buf = await globalThis.crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

export const api = {
  // ---------- 商品資料 ----------
  /** GET /api/categories */
  async getCategories() {
    await wait()
    return clone(categories)
  },

  /** GET /api/categories/:id */
  async getCategory(id) {
    await wait()
    const c = categories.find((x) => x.id === id)
    if (!c) throw new ApiError('not_found', '找不到此保險類別')
    return clone(c)
  },

  /** GET /api/companies */
  async getCompanies() {
    await wait()
    return clone(companies)
  },

  /** GET /api/plans?category=&...basics  — 依條件估算保費 */
  async getPlans(categoryId, basics = null) {
    await wait()
    return plans.filter((p) => p.categoryId === categoryId).map((p) => decoratePlan(p, basics))
  },

  /** GET /api/plans/featured  — 首頁精選 */
  async getFeaturedPlans() {
    await wait()
    return plans.filter((p) => p.badge).map((p) => decoratePlan(p, null))
  },

  /** GET /api/terms */
  async getTerms() {
    await wait()
    return clone(terms)
  },

  /** GET /api/scenarios?category= */
  async getScenarios(categoryId) {
    await wait()
    return clone(scenarios.filter((s) => s.categoryId === categoryId))
  },

  /** GET /api/data-sources */
  async getDataSources() {
    await wait()
    return companies.map((c) => {
      const own = plans.filter((p) => p.companyId === c.id)
      const latest = own.map((p) => p.source.updatedAt).sort().at(-1)
      return { company: c.name, planCount: own.length, type: 'mock', updatedAt: latest, sourceName: own[0]?.source.name }
    })
  },

  // ---------- 會員（示範） ----------
  /** POST /api/auth/register */
  async register({ email, password, name }) {
    await wait()
    const users = load('users', [])
    const normalized = String(email).trim().toLowerCase()
    if (users.some((u) => u.email === normalized)) throw new ApiError('email_taken', '此電子郵件已註冊')
    const user = { id: uid('u_'), email: normalized, name: name?.trim() || normalized.split('@')[0], passwordHash: await sha256(password) }
    save('users', [...users, user])
    const { passwordHash, ...publicUser } = user
    return publicUser
  },

  /** POST /api/auth/login */
  async login({ email, password }) {
    await wait()
    const users = load('users', [])
    const normalized = String(email).trim().toLowerCase()
    const user = users.find((u) => u.email === normalized)
    if (!user || user.passwordHash !== (await sha256(password))) throw new ApiError('invalid_credentials', '電子郵件或密碼錯誤')
    const { passwordHash, ...publicUser } = user
    return publicUser
  },

  // ---------- 會員收藏與已存比較 ----------
  /** GET /api/me/library */
  async getLibrary(userId) {
    await wait(0)
    const all = load('library', {})
    return clone(all[userId] || { comparisons: [], favorites: [] })
  },

  /** PUT /api/me/library */
  async saveLibrary(userId, library) {
    const all = load('library', {})
    all[userId] = library
    save('library', all)
    return clone(library)
  },

  // ---------- 訂單（模擬金流） ----------
  /** POST /api/orders */
  async createOrder({ userId, categoryId, planIds, conditionsSnapshot, email, method, cardNumber }) {
    await wait(DELAY ? 1200 : 0)
    if (method === 'card' && String(cardNumber || '').replace(/\D/g, '') === FAIL_CARD) {
      throw new ApiError('payment_failed', '付款失敗：發卡銀行拒絕此交易（模擬）。請更換卡片或付款方式後再試一次。')
    }
    const orders = load('orders', [])
    const order = {
      id: 'IW' + Date.now().toString().slice(-8) + Math.floor(Math.random() * 90 + 10),
      userId,
      categoryId,
      planIds,
      conditionsSnapshot,
      email,
      method,
      amount: REPORT_PRICE,
      paidAt: new Date().toISOString(),
    }
    save('orders', [...orders, order])
    return clone(order)
  },

  /** GET /api/me/orders */
  async getOrders(userId) {
    await wait(0)
    return load('orders', []).filter((o) => o.userId === userId)
  },

  /** GET /api/me/orders/:id */
  async getOrder(orderId, userId) {
    await wait()
    const order = load('orders', []).find((o) => o.id === orderId && o.userId === userId)
    if (!order) throw new ApiError('not_found', '找不到此報告或無權限檢視')
    return order
  },
}
