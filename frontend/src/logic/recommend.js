// 推薦計分（design D8，plan-recommendation）
// 分數 = 預算 40 + 必要保障 30 + 保額對應風險偏好 20 + 生活型態 10
// 每一個計分項目同時產生原因字串，確保「分數」與「原因」一致。

import { money } from './format'

export const WEIGHTS = { budget: 40, coverage: 30, risk: 20, lifestyle: 10 }
const RISK_TARGET = { low: 0.3, mid: 0.6, high: 1 }
const RISK_LABEL = { low: '保守省錢', mid: '平衡', high: '保障優先' }

/**
 * @param {object} plan  api.getPlans 回傳的方案（含 premium、totalCoverage）
 * @param {object} cond  條件：budgetMin, budgetMax, requiredCoverages[], lifestyle[], riskLevel
 * @param {object} ctx   { maxCoverage: 同類別最高保額加總, coverageLabels: {key: label}, lifestyleLabels: {id: label}, periodLabel }
 */
export function scorePlan(plan, cond, ctx) {
  const reasons = []
  const cautions = []
  const parts = {}
  const price = plan.premium.amount
  const periodLabel = ctx.periodLabel || ''

  // 1. 預算
  const max = Number(cond.budgetMax) || null
  if (!max || price <= max) {
    parts.budget = WEIGHTS.budget
    if (max) reasons.push(`${periodLabel}${money(price)}，在您 ${money(max)} 的預算內`)
  } else {
    const over = (price - max) / max
    parts.budget = WEIGHTS.budget * Math.max(0, 1 - over)
    cautions.push(`保費 ${money(price)} 超出您的預算上限 ${money(max)}（多 ${money(price - max)}）`)
  }

  // 2. 必要保障
  const req = cond.requiredCoverages || []
  if (req.length === 0) {
    parts.coverage = WEIGHTS.coverage
  } else {
    const have = req.filter((k) => plan.coverages[k])
    const missing = req.filter((k) => !plan.coverages[k])
    parts.coverage = (WEIGHTS.coverage * have.length) / req.length
    if (have.length) reasons.push(`包含您要求的${have.map((k) => ctx.coverageLabels?.[k] || k).join('、')}`)
    if (missing.length) cautions.push(`未包含您要求的${missing.map((k) => ctx.coverageLabels?.[k] || k).join('、')}`)
  }

  // 3. 保額對應風險偏好
  const ratio = ctx.maxCoverage ? plan.totalCoverage / ctx.maxCoverage : 0
  const target = RISK_TARGET[cond.riskLevel] ?? RISK_TARGET.mid
  const gap = Math.abs(ratio - target)
  parts.risk = WEIGHTS.risk * Math.max(0, 1 - gap * 1.5)
  if (gap <= 0.25) reasons.push(`保障額度符合您「${RISK_LABEL[cond.riskLevel] || '平衡'}」的風險偏好`)
  else if (ratio < target) cautions.push(`保障額度偏低，對「${RISK_LABEL[cond.riskLevel] || '平衡'}」的您可能不足`)
  else cautions.push('保障額度高於您的需求，可能多付保費')

  // 4. 生活型態
  const life = cond.lifestyle || []
  if (life.length === 0) {
    parts.lifestyle = WEIGHTS.lifestyle / 2
  } else {
    const match = life.filter((t) => plan.lifestyleTags.includes(t))
    parts.lifestyle = (WEIGHTS.lifestyle * match.length) / life.length
    if (match.length) reasons.push(`適合「${match.map((t) => ctx.lifestyleLabels?.[t] || t).join('、')}」的生活型態`)
  }

  // 額外注意：高自負額
  const maxDeductible = Math.max(0, ...Object.values(plan.coverages).map((c) => c.deductible || 0))
  if (maxDeductible >= 10000) cautions.push(`部分項目自負額較高（最高 ${money(maxDeductible)}）`)

  const score = Math.round(parts.budget + parts.coverage + parts.risk + parts.lifestyle)
  if (cautions.length === 0) cautions.push(plan.cons[0])

  return { planId: plan.id, score, parts, reasons: reasons.slice(0, 4), cautions: cautions.slice(0, 2) }
}

export function scoreAll(plans, cond, ctx) {
  const maxCoverage = Math.max(1, ...plans.map((p) => p.totalCoverage))
  const results = plans.map((p) => scorePlan(p, cond, { ...ctx, maxCoverage }))
  return Object.fromEntries(results.map((r) => [r.planId, r]))
}

export function topRecommendations(plans, cond, ctx, n = 3) {
  const scored = scoreAll(plans, cond, ctx)
  return [...plans]
    .sort((a, b) => scored[b.id].score - scored[a.id].score || a.premium.amount - b.premium.amount || a.id.localeCompare(b.id))
    .slice(0, n)
    .map((plan) => ({ plan, ...scored[plan.id] }))
}
