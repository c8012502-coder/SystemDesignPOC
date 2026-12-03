// 理賠試算（design D9，decision-support）
// 理賠 = 未涵蓋 ? 0 : max(0, min(損失, 保額) − 自負額)；自付 = 損失 − 理賠

export function validateLoss(value) {
  if (value === '' || value === null || value === undefined) return '請輸入損失金額'
  const n = Number(value)
  if (Number.isNaN(n)) return '損失金額必須是數字'
  if (n < 0) return '損失金額不可為負數'
  if (n > 100000000) return '損失金額不可超過 1 億元'
  return null
}

/**
 * @returns {{ payout: number, outOfPocket: number, reason: 'not-covered'|'capped'|'deductible'|'full', amount?: number, deductible?: number }}
 */
export function simulateClaim(plan, coverageKey, loss) {
  const l = Number(loss)
  const c = plan.coverages[coverageKey]
  if (!c) return { payout: 0, outOfPocket: l, reason: 'not-covered' }
  const capped = Math.min(l, c.amount)
  const payout = Math.max(0, capped - (c.deductible || 0))
  let reason = 'full'
  if (l > c.amount) reason = 'capped'
  else if (c.deductible > 0) reason = 'deductible'
  return { payout, outOfPocket: l - payout, reason, amount: c.amount, deductible: c.deductible || 0 }
}

export const REASON_TEXT = {
  'not-covered': '此方案不承保這種事故',
  capped: '損失超過保額，以保額扣除自負額為上限',
  deductible: '已扣除自負額',
  full: '全額理賠',
}
