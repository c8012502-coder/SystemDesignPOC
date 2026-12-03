// v-reveal：元素進入畫面時加上 .active，觸發設計稿的 reveal-up 動畫
// 用法：<div v-reveal> 或 <div v-reveal="200">（延遲毫秒）
let observer = null

function getObserver() {
  if (observer || typeof IntersectionObserver === 'undefined') return observer
  observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active')
          observer.unobserve(entry.target)
        }
      })
    },
    { threshold: 0.1 },
  )
  return observer
}

export const reveal = {
  mounted(el, binding) {
    el.classList.add('reveal-up')
    if (typeof binding.value === 'number') el.style.transitionDelay = `${binding.value}ms`
    const obs = getObserver()
    if (obs) obs.observe(el)
    else el.classList.add('active')
  },
  unmounted(el) {
    observer?.unobserve(el)
  },
}
