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
