// 保障差異摘要（decision-support）：只列出方案之間不同的項目
import { money, coverageText } from './format'

/**
 * @param {object[]} plans 2–4 個方案
 * @param {{key:string,label:string}[]} coverageDefs 類別的保障項目定義
 * @returns {string[]} 差異敘述
 */
export function coverageDifferences(plans, coverageDefs) {
  if (plans.length < 2) return []
  const name = (p) => `${p.company.shortName}「${p.name}」`
  const lines = []

  // 保費差額
  const sorted = [...plans].sort((a, b) => a.premium.amount - b.premium.amount)
  const cheap = sorted[0]
  const pricey = sorted.at(-1)
  if (pricey.premium.amount !== cheap.premium.amount) {
    lines.push(`${name(pricey)} 保費比 ${name(cheap)} 多 ${money(pricey.premium.amount - cheap.premium.amount)}`)
  }

  for (const def of coverageDefs) {
    const has = plans.filter((p) => p.coverages[def.key])
    const lacks = plans.filter((p) => !p.coverages[def.key])
    if (has.length && lacks.length) {
      lines.push(`${def.label}：${has.map(name).join('、')} 有涵蓋；${lacks.map(name).join('、')} 沒有`)
      continue
    }
    if (has.length === plans.length) {
      const amounts = new Set(plans.map((p) => coverageText(p.coverages[def.key])))
      const deds = new Set(plans.map((p) => p.coverages[def.key].deductible))
      if (amounts.size > 1) {
        const parts = plans.map((p) => `${p.company.shortName} ${coverageText(p.coverages[def.key])}`)
        lines.push(`${def.label} 保額不同：${parts.join('、')}`)
      }
      if (deds.size > 1) {
        const parts = plans.map((p) => `${p.company.shortName} ${money(p.coverages[def.key].deductible)}`)
        lines.push(`${def.label} 自負額不同：${parts.join('、')}`)
      }
    }
  }
  return lines
}
