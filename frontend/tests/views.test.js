// 頁面整合測試：在 jsdom 中掛載完整 App，走過主要流程，檢查畫面內容與 Vue 警告
import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createRouter, createMemoryHistory } from 'vue-router'
import App from '@/App.vue'
import { routes } from '@/router'
import { reveal } from '@/directives/reveal'
import { useAuthStore } from '@/stores/auth'
import { useCompareStore } from '@/stores/compare'

let warnSpy
let errorSpy

async function setup(path) {
  const pinia = createPinia()
  setActivePinia(pinia)
  const router = createRouter({ history: createMemoryHistory(), routes })
  router.beforeEach((to) => {
    if (to.meta.requiresAuth && !useAuthStore().user) return { name: 'login', query: { redirect: to.fullPath } }
  })
  router.push(path)
  await router.isReady()
  const wrapper = mount(App, {
    global: {
      plugins: [pinia, router],
      directives: { reveal },
      stubs: { Icon: { template: '<i />' } }, // Transition 使用 VTU 預設 stub（立即切換）
    },
    attachTo: document.body,
  })
  await settle()
  return { wrapper, router }
}

const settle = async () => {
  for (let i = 0; i < 5; i++) {
    await flushPromises()
    await new Promise((r) => setTimeout(r, 0))
  }
}

async function go(router, path) {
  await router.push(path)
  await settle()
}

// 頁面元件為延遲載入；先全部載入，避免第一次導覽時還在編譯造成時序誤判
beforeAll(async () => {
  await Promise.all(routes.filter((r) => typeof r.component === 'function').map((r) => r.component()))
})

beforeEach(() => {
  localStorage.clear()
  window.scrollTo = vi.fn()
  Element.prototype.scrollTo = vi.fn() // jsdom 未實作
  warnSpy = vi.spyOn(console, 'warn')
  errorSpy = vi.spyOn(console, 'error')
})
afterEach(() => {
  const vueWarnings = warnSpy.mock.calls.filter((c) => String(c[0]).includes('[Vue warn]'))
  expect(vueWarnings.map((c) => String(c[0]).slice(0, 300))).toEqual([])
  expect(errorSpy).not.toHaveBeenCalled()
  warnSpy.mockRestore()
  errorSpy.mockRestore()
  document.body.innerHTML = ''
})

describe('static pages render', () => {
  it.each([
    ['/', '找到符合你需求'],
    ['/select', '選擇您要比較的'],
    ['/glossary', '保險知識庫'],
    ['/data-sources', '保費資料從哪裡來'],
    ['/login', '示範登入'],
    ['/compare/car', '比較'],
    ['/recommend/car', '先告訴我們您的需求'],
    ['/checkout/car', 'NT$99'],
    ['/this/does/not/exist', '找不到頁面'],
    ['/quote/unknown', '找不到頁面'],
  ])('%s', async (path, text) => {
    const { wrapper } = await setup(path)
    expect(wrapper.text()).toContain(text)
    wrapper.unmount()
  })

  it('protected routes redirect to login', async () => {
    const { wrapper, router } = await setup('/member')
    expect(router.currentRoute.value.name).toBe('login')
    expect(router.currentRoute.value.query.redirect).toBe('/member')
    wrapper.unmount()
  })
})

describe('main flow: conditions → compare → recommend → decision → purchase → report', () => {
  it('works end to end', async () => {
    const { wrapper, router } = await setup('/quote/car')
    const text = () => wrapper.text()

    // 步驟一：未填必填欄位
    await wrapper.find('form').trigger('submit')
    await settle()
    expect(text()).toContain('請輸入主要駕駛人年齡')

    await wrapper.find('#driverAge').setValue('28')
    await wrapper.find('#carAge').setValue('3')
    await wrapper.find('#carValue').setValue('90')
    await wrapper.find('form').trigger('submit')
    await settle()
    expect(text()).toContain('您的預算與想要的保障')

    // 步驟二：預算下限大於上限
    await wrapper.find('input[aria-label="預算下限"]').setValue('30000')
    await wrapper.find('input[aria-label="預算上限"]').setValue('20000')
    await wrapper.find('form').trigger('submit')
    await settle()
    expect(text()).toContain('預算下限不可大於上限')
    await wrapper.find('input[aria-label="預算下限"]').setValue('')
    await wrapper.find('input[aria-label="預算上限"]').setValue('25000')
    const collisionChip = wrapper.findAll('button.chip-check').find((b) => b.text().includes('車體損失險'))
    await collisionChip.trigger('click')
    await wrapper.find('form').trigger('submit')
    await settle()

    // 步驟三：上一步保留值
    expect(text()).toContain('生活型態與風險偏好')
    await wrapper.findAll('button').find((b) => b.text().includes('上一步')).trigger('click')
    await settle()
    expect(wrapper.find('input[aria-label="預算上限"]').element.value).toBe('25000')
    await wrapper.find('form').trigger('submit')
    await settle()
    await wrapper.findAll('button.chip-check').find((b) => b.text().includes('每日通勤')).trigger('click')
    await wrapper.find('form').trigger('submit')
    await settle()
    expect(text()).toContain('請選擇您的風險偏好')
    await wrapper.findAll('[role="radio"]')[1].trigger('click')
    await wrapper.find('form').trigger('submit')
    await settle()

    // 比較頁：已依條件篩選（必含車體險、預算內）
    expect(router.currentRoute.value.path).toBe('/compare/car')
    expect(text()).toContain('您的條件')
    expect(text()).toContain('車體損失險')
    expect(text()).toContain('個方案符合')
    expect(text()).toContain('估算')
    expect(text()).toContain('解鎖完整報告')
    const headers = wrapper.findAll('thead th h3').map((h) => h.text())
    expect(headers.length).toBeGreaterThan(0)
    expect(headers).not.toContain('安心行 基本責任型') // 不含車體險

    // 術語點擊：不離開頁面
    await wrapper.findAll('button.term-link').find((b) => b.text().includes('最高自負額')).trigger('click')
    await settle()
    expect(text()).toContain('每次理賠時，要先由你自己負擔的金額')
    expect(router.currentRoute.value.path).toBe('/compare/car')
    await wrapper.find('[role="dialog"] button[aria-label="關閉"]').trigger('click')
    await settle()

    // 資料來源
    await wrapper.find('button[aria-label="查看保費資料來源"]').trigger('click')
    await settle()
    expect(text()).toContain('模擬資料（原型）')

    // 排序：保費由低到高
    await wrapper.find('select[aria-label="排序方式"]').setValue('premiumAsc')
    await settle()
    const prices = wrapper.findAll('tbody tr')[0].findAll('td').slice(1).map((td) => Number(td.text().replace(/[^\d]/g, '')))
    expect(prices).toEqual([...prices].sort((a, b) => a - b))

    // 決策按鈕：少於 2 個時停用
    const decisionBtn = () => wrapper.findAll('button').find((b) => b.text().includes('協助我決定'))
    expect(decisionBtn().attributes('disabled')).toBeDefined()
    const boxes = wrapper.findAll('thead input[type="checkbox"]')
    await boxes[0].setValue(true)
    await boxes[1].setValue(true)
    await settle()
    expect(decisionBtn().attributes('disabled')).toBeUndefined()

    // 清除篩選後顯示更多方案；設定不可能預算顯示無結果
    await wrapper.findAll('input[aria-label="保費上限"]')[0].setValue('10')
    await settle()
    expect(text()).toContain('沒有符合條件的方案')
    await wrapper.findAll('button').find((b) => b.text() === '清除篩選' && b.classes('btn-luxury')).trigger('click')
    await settle()
    expect(text()).toContain('共 7 / 7 個方案符合')
    expect(useCompareStore().byCategory.car.selected).toHaveLength(2)

    // 推薦頁
    await go(router, '/recommend/car')
    expect(text()).toContain('最適合您')
    expect(text()).toContain('推薦原因')
    expect(text()).toContain('NT$25,000')
    expect(wrapper.findAll('article').length).toBe(3)

    // 決策輔助
    await go(router, '/compare/car')
    expect(useCompareStore().byCategory.car.selected).toHaveLength(2)
    expect(decisionBtn().attributes('disabled')).toBeUndefined()
    await decisionBtn().trigger('click')
    await settle()
    expect(router.currentRoute.value.path).toBe('/decision/car')
    expect(text()).toContain('保障差異摘要')
    expect(text()).toContain('優缺點分析')
    expect(text()).toContain('保險公司理賠')
    expect(text()).toContain('估算值')
    // 鎖定情境
    await wrapper.findAll('[role="tab"]').find((b) => b.text().includes('車輛失竊')).trigger('click')
    await settle()
    expect(text()).toContain('「車輛失竊」情境需解鎖')
    // 無效損失金額
    await wrapper.find('#loss').setValue('-5')
    await settle()
    expect(text()).toContain('損失金額不可為負數')

    // 購買：未登入 → 登入 → 返回購買頁
    await go(router, '/checkout/car')
    expect(text()).toContain('無其他隱藏費用')
    expect(text()).toContain('本網站不販售保單')
    await wrapper.findAll('a').find((a) => a.text().includes('登入後購買')).trigger('click')
    await settle()
    expect(router.currentRoute.value.name).toBe('login')
    await wrapper.findAll('[role="tab"]')[1].trigger('click')
    await wrapper.find('#email').setValue('demo@example.com')
    await wrapper.find('#pw').setValue('password123')
    await wrapper.find('form').trigger('submit')
    await vi.waitFor(() => expect(router.currentRoute.value.path).toBe('/checkout/car'))
    await settle()

    // 條款未勾 → 按鈕停用；失敗卡號；成功
    const payBtn = () => wrapper.findAll('button[type="submit"]').find((b) => b.text().includes('確認付款'))
    await wrapper.find('input[aria-label="卡號"]').setValue('4000000000000002')
    await wrapper.find('input[aria-label="有效期限"]').setValue('1230')
    await wrapper.find('input[aria-label="安全碼"]').setValue('123')
    await settle()
    expect(payBtn().attributes('disabled')).toBeDefined()
    await wrapper.findAll('input[type="checkbox"]').at(-1).setValue(true)
    await settle()
    expect(payBtn().attributes('disabled')).toBeUndefined()
    await wrapper.find('form').trigger('submit')
    await settle()
    expect(text()).toContain('付款失敗')
    await wrapper.find('input[aria-label="卡號"]').setValue('4242424242424242')
    await wrapper.find('form').trigger('submit')
    await settle()
    expect(router.currentRoute.value.name).toBe('checkout-success')
    expect(text()).toContain('完整報告已解鎖')
    const orderId = router.currentRoute.value.params.orderId

    // 回比較頁：完整除外條款
    await go(router, '/compare/car')
    expect(text()).not.toContain('解鎖完整報告')
    expect(text()).toContain('您已擁有汽車險完整報告')

    // 再次購買 → 已擁有
    await go(router, '/checkout/car')
    expect(text()).toContain('您已擁有此報告')

    // 報告頁
    await go(router, `/reports/${orderId}`)
    expect(text()).toContain('汽車險比較報告')
    expect(text()).toContain('全部事故情境理賠試算')
    expect(text()).toContain('列印／另存 PDF')
    await go(router, '/reports/NOPE')
    expect(text()).toContain('找不到此報告或無權限檢視')

    // 會員中心
    await go(router, '/member?tab=reports')
    expect(text()).toContain('汽車險完整比較報告')
    wrapper.unmount()
  })
})

describe('member library', () => {
  it('save comparison, favorite, restore, empty states', async () => {
    const { wrapper, router } = await setup('/login')
    await wrapper.findAll('[role="tab"]')[1].trigger('click')
    await wrapper.find('#email').setValue('lib@example.com')
    await wrapper.find('#pw').setValue('password123')
    await wrapper.find('form').trigger('submit')
    await vi.waitFor(() => expect(router.currentRoute.value.path).toBe('/member'))
    await settle()
    expect(wrapper.text()).toContain('尚未儲存任何比較結果')
    await wrapper.findAll('[role="tab"]').find((t) => t.text().includes('收藏方案')).trigger('click')
    await settle()
    expect(wrapper.text()).toContain('尚未收藏任何方案')

    await go(router, '/compare/travel')
    await wrapper.find('select[aria-label="排序方式"]').setValue('premiumDesc')
    await wrapper.find('button[aria-label="收藏方案"]').trigger('click')
    await settle()
    expect(wrapper.find('button[aria-label="取消收藏"]').exists()).toBe(true)
    await wrapper.findAll('button').find((b) => b.text().includes('儲存比較結果')).trigger('click')
    await settle()
    await wrapper.find('#save-name').setValue('我的旅平險')
    await wrapper.find('form[aria-label="儲存比較結果"]').trigger('submit')
    await settle()
    expect(wrapper.text()).toContain('已儲存到會員中心')

    // 改掉排序後從會員中心還原
    await wrapper.find('select[aria-label="排序方式"]').setValue('premiumAsc')
    await go(router, '/member')
    expect(wrapper.text()).toContain('我的旅平險')
    await wrapper.findAll('button').find((b) => b.text() === '開啟').trigger('click')
    await settle()
    expect(router.currentRoute.value.path).toBe('/compare/travel')
    expect(wrapper.find('select[aria-label="排序方式"]').element.value).toBe('premiumDesc')

    await go(router, '/member?tab=favorites')
    expect(wrapper.text()).toContain('旅平險・')
    wrapper.unmount()
  })
})

describe('glossary and assistant', () => {
  it('searches terms and shows empty state', async () => {
    const { wrapper } = await setup('/glossary')
    await wrapper.find('input[type="search"]').setValue('求償')
    await settle()
    expect(wrapper.text()).toContain('代位求償')
    await wrapper.find('input[type="search"]').setValue('完全不存在的字')
    await settle()
    expect(wrapper.text()).toContain('找不到相關術語')
    wrapper.unmount()
  })

  it('AI assistant answers term questions', async () => {
    const { wrapper } = await setup('/')
    await wrapper.find('button[aria-label="開啟 AI 助手"]').trigger('click')
    await settle()
    await wrapper.find('input[aria-label="輸入問題"]').setValue('什麼是代位求償')
    await wrapper.find('[aria-label="AI 比價助手"] form').trigger('submit')
    await settle()
    expect(wrapper.text()).toContain('保險公司先賠你')
    wrapper.unmount()
  })
})
