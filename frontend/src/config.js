// 原型設定值（集中管理，方便調整）
export const REPORT_PRICE = 99 // 單一類別比較報告價格（NT$，一次付費）
export const FAIL_CARD = '4000000000000002' // 模擬付款失敗卡號
export const PAYMENT_METHODS = [
  { id: 'card', label: '信用卡', icon: 'lucide:credit-card' },
  { id: 'linepay', label: 'LINE Pay', icon: 'lucide:smartphone' },
  { id: 'applepay', label: 'Apple Pay', icon: 'mdi:apple' },
]
export const FREE_LIMITS = {
  claimTerms: 1, // 未解鎖時理賠條件顯示幾項
  exclusions: 1, // 未解鎖時除外條款顯示幾項
  pros: 1,
  cons: 1,
}
