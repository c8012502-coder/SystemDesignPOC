// AI 助手規則式回覆（site-shell，原型示範功能，非真正的 AI）
// 回傳 { text, links: [{ label, to }] }

// 順序有意義：「機車險」包含「車險」，所以汽車必須最後比對；「海外醫療」屬旅平險，所以旅平險要在醫療險之前
export const CATEGORY_KEYWORDS = {
  scooter: ['機車', '摩托車', '騎車', '重機', '外送'],
  travel: ['旅平', '旅遊', '出國', '旅行', '班機'],
  health: ['醫療險', '實支實付', '住院', '開刀', '手術', '醫療', '癌症', '重大傷病'],
  life: ['壽險', '人壽', '身故', '家人保障', '房貸'],
  fire: ['火險', '住宅', '房屋', '地震', '租屋', '颱風'],
  car: ['汽車', '車險', '開車', '轎車'],
}

const TOPICS = ['解釋保險術語（例如：什麼是自負額？）', '推薦適合的方案（例如：推薦機車險）', '比較各家方案（例如：比較汽車險）', '付費報告內容與價格']

export function assistantReply(input, terms = []) {
  const q = String(input || '').trim()
  if (!q) return { text: '請輸入您的問題。', links: [] }

  // 1. 術語
  const term = terms.find((t) => q.includes(t.name.replace(/（.*）/, '')) || q.includes(t.name))
  if (term) {
    return {
      text: `「${term.name}」：${term.short}\n\n例如：${term.example}`,
      links: [{ label: '在知識庫查看完整說明', to: { path: '/glossary', query: { q: term.name.replace(/（.*）/, '') } } }],
    }
  }

  const cat = Object.entries(CATEGORY_KEYWORDS).find(([, kws]) => kws.some((k) => q.includes(k)))?.[0]

  // 2. 付費／價格
  if (/(價格|多少錢|付費|報告|費用|收費)/.test(q)) {
    return {
      text: '基本比較、篩選、術語解釋與推薦都是免費的。完整比較報告每個類別 NT$99，一次付費、無訂閱、無其他費用，可解鎖完整理賠條件、除外條款、優缺點分析與全部情境試算。',
      links: [{ label: '查看免費與付費內容差異', to: cat ? `/checkout/${cat}` : '/checkout/car' }],
    }
  }

  // 3. 推薦
  if (/(推薦|適合|哪個好|怎麼選|建議)/.test(q)) {
    return cat
      ? { text: '我可以依照您的預算、生活型態與風險偏好推薦方案，請先花一分鐘填寫條件。', links: [{ label: '開始輸入條件', to: `/quote/${cat}` }, { label: '查看推薦結果', to: `/recommend/${cat}` }] }
      : { text: '請問您想了解哪一種保險？目前提供汽車險、機車險、旅平險、住宅火險、醫療險、壽險。', links: [{ label: '前往保險選擇', to: '/select' }] }
  }

  // 4. 比較
  if (/(比較|比價|差別|差異)/.test(q) || cat) {
    return cat
      ? { text: '已為您準備好比較頁，可同時看到各家保費、保額、理賠條件與除外條款。', links: [{ label: '前往方案比較', to: `/compare/${cat}` }] }
      : { text: '請先選擇要比較的保險類別。', links: [{ label: '前往保險選擇', to: '/select' }] }
  }

  return { text: '抱歉，我還不太懂這個問題。目前我可以協助：\n' + TOPICS.map((t) => '・' + t).join('\n'), links: [] }
}
