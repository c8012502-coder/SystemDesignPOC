import { describe, it, expect } from 'vitest'
import { api } from '@/services/api'
import { categories } from '@/services/mock/categories'
import { terms } from '@/services/mock/terms'
import { filterPlans, sortPlans, emptyFilters, rowIsUniform } from '@/logic/filterSort'
import { scorePlan, scoreAll, topRecommendations } from '@/logic/recommend'
import { simulateClaim, validateLoss } from '@/logic/claimSim'
import { coverageDifferences } from '@/logic/diff'
import { validateBasics, validateBudget, validateStyle } from '@/logic/validate'
import { parseTermText, searchTerms } from '@/logic/text'
import { assistantReply } from '@/logic/assistant'

const car = categories.find((c) => c.id === 'car')
const ctx = { coverageLabels: Object.fromEntries(car.coverages.map((c) => [c.key, c.label])), lifestyleLabels: {}, periodLabel: '年繳 ' }
const carPlans = await api.getPlans('car', { driverAge: 35, carAge: 3, carValue: 80 })

describe('filterPlans', () => {
  it('no filters returns everything', () => {
    expect(filterPlans(carPlans, emptyFilters())).toHaveLength(carPlans.length)
  })
  it('filters by company', () => {
    const r = filterPlans(carPlans, { ...emptyFilters(), companies: ['haiyue', 'qinglan'] })
    expect(r.length).toBeGreaterThan(0)
    expect(r.every((p) => ['haiyue', 'qinglan'].includes(p.companyId))).toBe(true)
  })
  it('filters by required coverage', () => {
    const r = filterPlans(carPlans, { ...emptyFilters(), requiredCoverages: ['theft'] })
    expect(r.every((p) => p.coverages.theft)).toBe(true)
    expect(r.length).toBeLessThan(carPlans.length)
  })
  it('filters by premium range and min coverage', () => {
    const r = filterPlans(carPlans, { ...emptyFilters(), premiumMax: 15000, minCoverage: 5000000 })
    expect(r.every((p) => p.premium.amount <= 15000 && p.totalCoverage >= 5000000)).toBe(true)
  })
  it('returns empty when nothing matches', () => {
    expect(filterPlans(carPlans, { ...emptyFilters(), premiumMax: 10 })).toHaveLength(0)
  })
})

describe('sortPlans', () => {
  it('sorts by premium ascending and descending', () => {
    const asc = sortPlans(carPlans, 'premiumAsc').map((p) => p.premium.amount)
    expect(asc).toEqual([...asc].sort((a, b) => a - b))
    const desc = sortPlans(carPlans, 'premiumDesc').map((p) => p.premium.amount)
    expect(desc).toEqual([...desc].sort((a, b) => b - a))
  })
  it('sorts by coverage and by score', () => {
    const cov = sortPlans(carPlans, 'coverageDesc').map((p) => p.totalCoverage)
    expect(cov).toEqual([...cov].sort((a, b) => b - a))
    const scores = Object.fromEntries(carPlans.map((p, i) => [p.id, i]))
    expect(sortPlans(carPlans, 'score', scores)[0].id).toBe(carPlans.at(-1).id)
  })
  it('does not mutate input', () => {
    const ids = carPlans.map((p) => p.id)
    sortPlans(carPlans, 'premiumDesc')
    expect(carPlans.map((p) => p.id)).toEqual(ids)
  })
  it('rowIsUniform detects identical rows', () => {
    expect(rowIsUniform(carPlans, (p) => !!p.coverages.compulsory)).toBe(true)
    expect(rowIsUniform(carPlans, (p) => !!p.coverages.theft)).toBe(false)
  })
})

describe('recommendation scoring', () => {
  const cond = { budgetMax: 15000, requiredCoverages: ['collision'], lifestyle: ['commute'], riskLevel: 'mid' }

  it('over-budget plan scores lower than identical in-budget plan', () => {
    const p = carPlans.find((x) => x.id === 'car-beichen-typec')
    const cheap = { ...p, premium: { ...p.premium, amount: 10000 } }
    const pricey = { ...p, id: 'x', premium: { ...p.premium, amount: 20000 } }
    const c = { ...ctx, maxCoverage: 30000000 }
    expect(scorePlan(cheap, cond, c).score).toBeGreaterThan(scorePlan(pricey, cond, c).score)
    expect(scorePlan(pricey, cond, c).cautions.join()).toContain('超出您的預算')
  })

  it('is deterministic', () => {
    expect(topRecommendations(carPlans, cond, ctx)).toEqual(topRecommendations(carPlans, cond, ctx))
  })

  it('reasons reference the user budget and required coverage', () => {
    const top = topRecommendations(carPlans, cond, ctx)
    expect(top).toHaveLength(3)
    const withCollision = top.find((r) => r.plan.coverages.collision && r.plan.premium.amount <= 15000)
    expect(withCollision.reasons.join()).toContain('NT$15,000')
    expect(withCollision.reasons.join()).toContain('車體損失險')
    top.forEach((r) => {
      expect(r.reasons.length).toBeGreaterThanOrEqual(1)
      expect(r.cautions.length).toBeGreaterThanOrEqual(1)
      expect(r.score).toBeGreaterThanOrEqual(0)
      expect(r.score).toBeLessThanOrEqual(100)
    })
  })

  it('returns all plans when fewer than n', () => {
    expect(topRecommendations(carPlans.slice(0, 2), cond, ctx)).toHaveLength(2)
  })

  it('scoreAll keys every plan', () => {
    expect(Object.keys(scoreAll(carPlans, cond, ctx))).toHaveLength(carPlans.length)
  })
})

describe('claim simulator', () => {
  const plan = { coverages: { collision: { amount: 300000, deductible: 5000 }, thirdPartyProperty: { amount: 500000, deductible: 0 } } }
  it('not covered pays 0', () => {
    expect(simulateClaim(plan, 'theft', 80000)).toMatchObject({ payout: 0, outOfPocket: 80000, reason: 'not-covered' })
  })
  it('subtracts deductible', () => {
    expect(simulateClaim(plan, 'collision', 80000)).toMatchObject({ payout: 75000, outOfPocket: 5000, reason: 'deductible' })
  })
  it('caps at insured amount minus deductible', () => {
    expect(simulateClaim(plan, 'collision', 450000)).toMatchObject({ payout: 295000, outOfPocket: 155000, reason: 'capped' })
  })
  it('full payout without deductible', () => {
    expect(simulateClaim(plan, 'thirdPartyProperty', 80000)).toMatchObject({ payout: 80000, outOfPocket: 0, reason: 'full' })
  })
  it('validates loss input', () => {
    expect(validateLoss(-1)).toBeTruthy()
    expect(validateLoss('abc')).toBeTruthy()
    expect(validateLoss('')).toBeTruthy()
    expect(validateLoss(5000)).toBeNull()
  })
})

describe('coverage differences', () => {
  it('lists only differing items plus premium gap', () => {
    const a = carPlans.find((p) => p.id === 'car-chenxing-basic')
    const b = carPlans.find((p) => p.id === 'car-panchuan-theft')
    const lines = coverageDifferences([a, b], car.coverages)
    expect(lines.some((l) => l.includes('竊盜損失險') && l.includes('沒有'))).toBe(true)
    expect(lines.some((l) => l.includes('保費比'))).toBe(true)
    expect(lines.some((l) => l.startsWith('強制汽車責任險'))).toBe(false)
  })
})

describe('condition validation', () => {
  it('requires fields and checks ranges', () => {
    expect(validateBasics(car, {})).toHaveProperty('driverAge', '請輸入主要駕駛人年齡')
    expect(validateBasics(car, { driverAge: 10, carAge: 1, carValue: 80 })).toHaveProperty('driverAge')
    expect(validateBasics(car, { driverAge: 30, carAge: 1, carValue: 80 })).toEqual({})
  })
  it('budget min cannot exceed max', () => {
    expect(validateBudget({ budgetMin: 5000, budgetMax: 1000 })).toHaveProperty('budgetMin', '預算下限不可大於上限')
    expect(validateBudget({ budgetMin: 1000, budgetMax: 5000 })).toEqual({})
    expect(validateBudget({ budgetMin: 1000, budgetMax: '' })).toHaveProperty('budgetMax')
  })
  it('risk level required', () => {
    expect(validateStyle({})).toHaveProperty('riskLevel')
  })
})

describe('text helpers', () => {
  it('parses term markup', () => {
    expect(parseTermText('先扣{{term:deductible}}再賠')).toEqual([{ text: '先扣' }, { termId: 'deductible' }, { text: '再賠' }])
  })
  it('searches terms', () => {
    expect(searchTerms(terms, '求償').map((t) => t.id)).toContain('subrogation')
    expect(searchTerms(terms, 'zzz不存在')).toHaveLength(0)
    expect(searchTerms(terms, '', 'travel').every((t) => !t.categoryIds.length || t.categoryIds.includes('travel'))).toBe(true)
  })
})

describe('assistant replies', () => {
  it('explains a term with a glossary link', () => {
    const r = assistantReply('什麼是自負額', terms)
    expect(r.text).toContain('自負額')
    expect(r.links[0].to.path).toBe('/glossary')
  })
  it('guides recommendation requests', () => {
    expect(assistantReply('推薦機車險', terms).links[0].to).toBe('/quote/scooter')
  })
  it('lists topics for unknown questions', () => {
    expect(assistantReply('今天天氣如何', terms).text).toContain('目前我可以協助')
  })
})
