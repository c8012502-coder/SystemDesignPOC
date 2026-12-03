// 方案篩選、排序與「只顯示差異」計算（plan-comparison）

/**
 * @typedef {object} Filters
 * @property {number|null} premiumMin
 * @property {number|null} premiumMax
 * @property {number|null} minCoverage  最低保障額度（各項保額加總）
 * @property {string[]} companies       空陣列 = 不限
 * @property {string[]} requiredCoverages
 */

export const emptyFilters = () => ({ premiumMin: null, premiumMax: null, minCoverage: null, companies: [], requiredCoverages: [] })

const isSet = (v) => v !== null && v !== undefined && v !== '' && !Number.isNaN(Number(v))

export function filterPlans(plans, f) {
  return plans.filter((p) => {
    if (isSet(f.premiumMin) && p.premium.amount < Number(f.premiumMin)) return false
    if (isSet(f.premiumMax) && p.premium.amount > Number(f.premiumMax)) return false
    if (isSet(f.minCoverage) && p.totalCoverage < Number(f.minCoverage)) return false
    if (f.companies?.length && !f.companies.includes(p.companyId)) return false
    if (f.requiredCoverages?.length && !f.requiredCoverages.every((k) => p.coverages[k])) return false
    return true
  })
}

export const SORT_OPTIONS = [
  { id: 'score', label: '推薦分數（高到低）' },
  { id: 'premiumAsc', label: '保費（低到高）' },
  { id: 'premiumDesc', label: '保費（高到低）' },
  { id: 'coverageDesc', label: '保障額度（高到低）' },
]

/** scores：{ [planId]: number }，排序 score 時使用 */
export function sortPlans(plans, sortKey, scores = {}) {
  const arr = [...plans]
  const byName = (a, b) => a.id.localeCompare(b.id)
  const cmp = {
    score: (a, b) => (scores[b.id] ?? 0) - (scores[a.id] ?? 0) || a.premium.amount - b.premium.amount || byName(a, b),
    premiumAsc: (a, b) => a.premium.amount - b.premium.amount || byName(a, b),
    premiumDesc: (a, b) => b.premium.amount - a.premium.amount || byName(a, b),
    coverageDesc: (a, b) => b.totalCoverage - a.totalCoverage || byName(a, b),
  }[sortKey] ?? (() => 0)
  return arr.sort(cmp)
}

/** 判斷一列在所有方案中的值是否都相同（用於「只顯示差異」） */
export function rowIsUniform(plans, getValue) {
  if (plans.length < 2) return false
  const first = JSON.stringify(getValue(plans[0]))
  return plans.every((p) => JSON.stringify(getValue(p)) === first)
}
