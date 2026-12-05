export const money = (n) => (n == null ? '—' : 'NT$' + Math.round(n).toLocaleString('zh-TW'))

/** 大金額以「萬」表示：3,000,000 → 300 萬 */
export function amountShort(n) {
  if (n == null) return '—'
  if (n >= 10000 && n % 10000 === 0) return (n / 10000).toLocaleString('zh-TW') + ' 萬'
  if (n >= 10000) return (n / 10000).toFixed(1).replace(/\.0$/, '') + ' 萬'
  return n.toLocaleString('zh-TW') + ' 元'
}

/** 保障項目的顯示值：有 text（例如豁免保費「失能後免繳」）就顯示文字，否則顯示保險金額 */
export const coverageText = (c) => (c?.text ? c.text : amountShort(c?.amount))

export const dateTW = (iso) => {
  if (!iso) return '—'
  const d = new Date(iso)
  return `${d.getFullYear()} 年 ${d.getMonth() + 1} 月 ${d.getDate()} 日`
}

export const dateTimeTW = (iso) => {
  const d = new Date(iso)
  return `${dateTW(iso)} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}
