import { describe, it, expect, beforeEach } from 'vitest'
import { api } from '@/services/api'
import { FAIL_CARD, REPORT_PRICE } from '@/config'

beforeEach(() => localStorage.clear())

describe('api.getPlans premium estimation', () => {
  it('returns base premium without conditions, not marked estimated', async () => {
    const plans = await api.getPlans('car')
    expect(plans.every((p) => p.premium.amount === p.basePremium && !p.premium.estimated)).toBe(true)
    expect(plans[0].company.name).toMatch(/產險$/)
  })

  it('young drivers pay more than middle-aged drivers', async () => {
    const young = await api.getPlans('car', { driverAge: 21, carAge: 2, carValue: 80 })
    const mid = await api.getPlans('car', { driverAge: 40, carAge: 2, carValue: 80 })
    young.forEach((p, i) => {
      expect(p.premium.estimated).toBe(true)
      expect(p.premium.amount).toBeGreaterThan(mid[i].premium.amount)
    })
  })

  it('longer trips and western destinations cost more', async () => {
    const short = await api.getPlans('travel', { travelerAge: 30, tripDays: 5, destination: 'asia' })
    const long = await api.getPlans('travel', { travelerAge: 30, tripDays: 14, destination: 'western' })
    long.forEach((p, i) => expect(p.premium.amount).toBeGreaterThan(short[i].premium.amount))
  })

  it('health premium rises with age and riskier occupation class; plans come from life insurers', async () => {
    const young = await api.getPlans('health', { insuredAge: 28, occupationClass: '1' })
    const older = await api.getPlans('health', { insuredAge: 55, occupationClass: '1' })
    const risky = await api.getPlans('health', { insuredAge: 28, occupationClass: '5' })
    expect(young[0].company.name).toMatch(/人壽$/)
    young.forEach((p, i) => {
      expect(p.premium.estimated).toBe(true)
      expect(older[i].premium.amount).toBeGreaterThan(p.premium.amount)
      expect(risky[i].premium.amount).toBeGreaterThan(p.premium.amount)
    })
  })

  it('life premium rises with age and smoking; longer term costs more', async () => {
    const base = await api.getPlans('life', { insuredAge: 30, smoker: 'no', termYears: '20' })
    const older = await api.getPlans('life', { insuredAge: 50, smoker: 'no', termYears: '20' })
    const smoker = await api.getPlans('life', { insuredAge: 30, smoker: 'yes', termYears: '20' })
    const longer = await api.getPlans('life', { insuredAge: 30, smoker: 'no', termYears: '30' })
    base.forEach((p, i) => {
      expect(older[i].premium.amount).toBeGreaterThan(p.premium.amount)
      expect(smoker[i].premium.amount).toBeGreaterThan(p.premium.amount)
      expect(longer[i].premium.amount).toBeGreaterThan(p.premium.amount)
    })
  })
})

describe('api auth', () => {
  it('registers, rejects duplicates, and checks passwords', async () => {
    const u = await api.register({ email: 'Test@Example.com', password: 'password123' })
    expect(u.email).toBe('test@example.com')
    expect(u.passwordHash).toBeUndefined()
    expect(JSON.stringify(localStorage)).not.toContain('password123')
    await expect(api.register({ email: 'test@example.com', password: 'x' })).rejects.toMatchObject({ code: 'email_taken' })
    await expect(api.login({ email: 'test@example.com', password: 'wrong' })).rejects.toMatchObject({ code: 'invalid_credentials' })
    await expect(api.login({ email: 'test@example.com', password: 'password123' })).resolves.toMatchObject({ id: u.id })
  })
})

describe('api orders (mock payment)', () => {
  const base = { userId: 'u1', categoryId: 'car', planIds: ['a'], conditionsSnapshot: {}, email: 'a@b.c' }

  it('rejects the simulated failing card', async () => {
    await expect(api.createOrder({ ...base, method: 'card', cardNumber: FAIL_CARD.replace(/(\d{4})/g, '$1-').slice(0, -1) })).rejects.toMatchObject({ code: 'payment_failed' })
    expect(await api.getOrders('u1')).toHaveLength(0)
  })

  it('creates an order and only its owner can read it', async () => {
    const o = await api.createOrder({ ...base, method: 'linepay' })
    expect(o.amount).toBe(REPORT_PRICE)
    expect(await api.getOrder(o.id, 'u1')).toMatchObject({ id: o.id })
    await expect(api.getOrder(o.id, 'someone-else')).rejects.toMatchObject({ code: 'not_found' })
  })
})

describe('api.assistantChat', () => {
  it('answers terms outside the flow and starts the flow on recommendation requests', async () => {
    const term = await api.assistantChat({ text: '什麼是自負額' })
    expect(term.state).toBeNull()
    expect(term.messages[0].text).toContain('自負額')
    const start = await api.assistantChat({ text: '不知道怎麼選' })
    expect(start.state.active).toBe(true)
    expect(start.messages[0].quick).toHaveLength(7) // 6 險種＋取消
  })

  it('returns the same top 3 as the recommendation logic for the collected conditions', async () => {
    let state = null
    let res
    for (const input of [{ value: 'cmd:start' }, { value: 'cat:car' }, { text: '35' }, { text: '3' }, { text: '80' }, { value: 'budget:14000' }, { value: 'cov:' }, { value: 'risk:mid' }]) {
      res = await api.assistantChat({ ...input, state })
      state = res.state
    }
    const { conditions } = res.result
    const { topRecommendations } = await import('@/logic/recommend')
    const { categories, LIFESTYLE_OPTIONS } = await import('@/services/mock/categories')
    const car = categories.find((c) => c.id === 'car')
    const plans = await api.getPlans('car', conditions.basics)
    const ctx = { coverageLabels: Object.fromEntries(car.coverages.map((c) => [c.key, c.label])), lifestyleLabels: Object.fromEntries(LIFESTYLE_OPTIONS.map((o) => [o.id, o.label])), periodLabel: '年繳 ' }
    const expected = topRecommendations(plans, conditions, ctx, 3).map((r) => r.plan.id)
    const msg = res.messages[0]
    expect(msg.plans.map((p) => p.id)).toEqual(expected)
    expect(msg.plans.every((p) => p.company && p.premium > 0 && p.reason)).toBe(true)
    expect(msg.links.map((l) => l.label)).toEqual(['查看完整比較', '推薦詳情', '決策輔助（差異・優缺點・理賠試算）'])
    expect(msg.links[2].to.query.plans).toBe(expected.slice(0, 2).join(','))
  })
})
