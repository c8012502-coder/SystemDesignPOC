import { describe, it, expect } from 'vitest'
import { categories } from '@/services/mock/categories'
import { companies } from '@/services/mock/companies'
import { plans } from '@/services/mock/plans'
import { terms } from '@/services/mock/terms'
import { scenarios } from '@/services/mock/scenarios'

const termIds = new Set(terms.map((t) => t.id))
const termRefs = (text) => [...text.matchAll(/\{\{term:(\w+)\}\}/g)].map((m) => m[1])

describe('mock data', () => {
  it('has the four property insurance categories', () => {
    expect(categories.map((c) => c.id)).toEqual(['car', 'scooter', 'travel', 'fire'])
  })

  it.each(categories)('category $id has at least 6 plans and 3 scenarios, first scenario free', (cat) => {
    expect(plans.filter((p) => p.categoryId === cat.id).length).toBeGreaterThanOrEqual(6)
    const sc = scenarios.filter((s) => s.categoryId === cat.id)
    expect(sc.length).toBeGreaterThanOrEqual(3)
    expect(sc[0].free).toBe(true)
    expect(sc.slice(1).every((s) => !s.free)).toBe(true)
  })

  it.each(plans)('plan $id has all required fields', (plan) => {
    const cat = categories.find((c) => c.id === plan.categoryId)
    expect(cat).toBeTruthy()
    expect(companies.some((c) => c.id === plan.companyId)).toBe(true)
    expect(plan.basePremium).toBeGreaterThan(0)
    const coverageKeys = cat.coverages.map((c) => c.key)
    for (const [key, c] of Object.entries(plan.coverages)) {
      expect(coverageKeys).toContain(key)
      expect(c.amount).toBeGreaterThan(0)
      expect(c.deductible).toBeGreaterThanOrEqual(0)
    }
    expect(plan.claimTerms.length).toBeGreaterThanOrEqual(2)
    expect(plan.exclusions.length).toBeGreaterThanOrEqual(2)
    expect(plan.pros.length).toBeGreaterThanOrEqual(2)
    expect(plan.cons.length).toBeGreaterThanOrEqual(2)
    expect(Array.isArray(plan.lifestyleTags)).toBe(true)
    expect(plan.source).toMatchObject({ name: expect.any(String), type: 'mock', updatedAt: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/) })
  })

  it('every {{term:id}} reference points to an existing term', () => {
    const texts = plans.flatMap((p) => [...p.claimTerms, ...p.exclusions, ...p.pros, ...p.cons])
    for (const id of texts.flatMap(termRefs)) expect(termIds).toContain(id)
    for (const t of terms) for (const r of t.related) expect(termIds).toContain(r)
  })

  it('includes the required glossary terms (at least 10)', () => {
    expect(terms.length).toBeGreaterThanOrEqual(10)
    for (const id of ['deductible', 'subrogation', 'exclusion', 'waitingPeriod', 'sumInsured', 'thirdPartyLiability', 'collisionTypes', 'excessLiability', 'underInsurance', 'claimDeadline']) {
      expect(termIds).toContain(id)
    }
  })

  it('scenario coverage keys exist in their category', () => {
    for (const s of scenarios) {
      const cat = categories.find((c) => c.id === s.categoryId)
      expect(cat.coverages.map((c) => c.key)).toContain(s.coverageKey)
    }
  })
})
