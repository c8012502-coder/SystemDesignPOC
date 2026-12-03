// 文字處理：術語標記解析、術語搜尋

/** 將含 {{term:id}} 的字串切成片段：[{text}, {termId}] */
export function parseTermText(text) {
  const parts = []
  const re = /\{\{term:(\w+)\}\}/g
  let last = 0
  let m
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push({ text: text.slice(last, m.index) })
    parts.push({ termId: m[1] })
    last = re.lastIndex
  }
  if (last < text.length) parts.push({ text: text.slice(last) })
  return parts
}

/** 去掉術語標記，換成術語名稱（用於純文字情境） */
export function plainText(text, termsById = {}) {
  return text.replace(/\{\{term:(\w+)\}\}/g, (_, id) => termsById[id]?.name || id)
}

/** 知識庫搜尋：名稱、白話解釋、詳細說明、案例皆可比對 */
export function searchTerms(terms, keyword, categoryId = 'all') {
  const kw = String(keyword || '').trim().toLowerCase()
  return terms.filter((t) => {
    if (categoryId !== 'all' && t.categoryIds.length && !t.categoryIds.includes(categoryId)) return false
    if (!kw) return true
    return [t.name, t.short, t.detail, t.example].some((s) => s.toLowerCase().includes(kw))
  })
}
