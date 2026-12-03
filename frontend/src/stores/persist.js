// localStorage 讀寫工具。原型階段所有使用者資料都只存在瀏覽器（design D6）。
// 後端串接後，這些資料改由 API 保存，store 介面不變。
const PREFIX = 'iw.'

export function load(key, fallback) {
  try {
    const raw = globalThis.localStorage?.getItem(PREFIX + key)
    return raw == null ? fallback : JSON.parse(raw)
  } catch {
    return fallback
  }
}

export function save(key, value) {
  try {
    globalThis.localStorage?.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    /* 儲存空間已滿或被停用時忽略 */
  }
}

export function remove(key) {
  globalThis.localStorage?.removeItem(PREFIX + key)
}

export function uid(prefix = '') {
  return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
}
