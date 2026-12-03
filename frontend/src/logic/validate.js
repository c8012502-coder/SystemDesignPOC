// 條件輸入驗證（insurance-search）
// 回傳 { 欄位key: 錯誤訊息 }，空物件代表通過

export function validateBasics(category, basics) {
  const errors = {}
  for (const f of category.conditionFields) {
    const v = basics?.[f.key]
    if (v === '' || v === null || v === undefined) {
      errors[f.key] = `請${f.type === 'select' ? '選擇' : '輸入'}${f.label}`
      continue
    }
    if (f.type === 'number') {
      const n = Number(v)
      if (Number.isNaN(n)) errors[f.key] = `${f.label}必須是數字`
      else if (n < f.min || n > f.max) errors[f.key] = `${f.label}需介於 ${f.min}–${f.max} ${f.unit || ''}`.trim()
    }
  }
  return errors
}

export function validateBudget({ budgetMin, budgetMax }) {
  const errors = {}
  const hasMin = budgetMin !== '' && budgetMin != null
  const hasMax = budgetMax !== '' && budgetMax != null
  if (!hasMax) errors.budgetMax = '請輸入預算上限'
  if (hasMin && Number(budgetMin) < 0) errors.budgetMin = '預算不可為負數'
  if (hasMax && Number(budgetMax) <= 0) errors.budgetMax = '預算上限需大於 0'
  if (hasMin && hasMax && Number(budgetMin) > Number(budgetMax)) errors.budgetMin = '預算下限不可大於上限'
  return errors
}

export function validateStyle({ riskLevel }) {
  return riskLevel ? {} : { riskLevel: '請選擇您的風險偏好' }
}

export const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(s || '').trim())
