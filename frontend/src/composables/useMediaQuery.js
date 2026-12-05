import { onBeforeUnmount, ref } from 'vue'

/**
 * 追蹤 CSS media query 是否符合（例如 '(min-width: 1024px) and (hover: hover)'）。
 * 不支援 matchMedia 的環境（jsdom 測試）回傳 fallback。
 */
export function useMediaQuery(query, fallback = false) {
  const mql = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(query) : null
  const matches = ref(mql ? mql.matches : fallback)
  if (mql) {
    const onChange = (e) => (matches.value = e.matches)
    mql.addEventListener('change', onChange)
    onBeforeUnmount(() => mql.removeEventListener('change', onChange))
  }
  return matches
}
