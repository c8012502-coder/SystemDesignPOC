// 頁面整合測試：在 jsdom 中掛載完整 App，走過主要流程，檢查畫面內容與 Vue 警告
import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createRouter, createMemoryHistory } from 'vue-router'
import App from '@/App.vue'
import CategoryShowcase from '@/components/home/CategoryShowcase.vue'
import { nextTick } from 'vue'
import { routes, installGuards } from '@/router'
import { reveal } from '@/directives/reveal'
import { useCompareStore } from '@/stores/compare'

let warnSpy
let errorSpy

async function setup(path) {
  const pinia = createPinia()
  setActivePinia(pinia)
  const router = createRouter({ history: createMemoryHistory(), routes })
  installGuards(router)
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
    ['/', '不用反覆填資料、切換頁面'],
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

  it('home is dark, other pages are light (theme follows route)', async () => {
    const { wrapper, router } = await setup('/')
    expect(document.documentElement.dataset.theme).toBe('dark')
    await go(router, '/select')
    expect(document.documentElement.dataset.theme).toBe('light')
    await go(router, '/')
    expect(document.documentElement.dataset.theme).toBe('dark')
    wrapper.unmount()
  })

  it('protected routes redirect to login', async () => {
    const { wrapper, router } = await setup('/member')
    expect(router.currentRoute.value.name).toBe('login')
    expect(router.currentRoute.value.query.redirect).toBe('/member')
    wrapper.unmount()
  })
})

describe('home showcase animation', () => {
  async function mountShowcase() {
    const router = createRouter({ history: createMemoryHistory(), routes })
    router.push('/')
    await router.isReady()
    const wrapper = mount(CategoryShowcase, { global: { plugins: [createPinia(), router], stubs: { Icon: { template: '<i />' } } }, attachTo: document.body })
    return { wrapper, router }
  }
  afterEach(() => {
    vi.useRealTimers()
    delete window.matchMedia
  })

  it('plays stack → scatter → gray → done; cards only become interactive after the animation', async () => {
    // 逐層往上堆疊：後進場的卡片 z-index 較高
    vi.useFakeTimers()
    const { wrapper } = await mountShowcase()
    const root = () => wrapper.find('[data-testid="showcase"]').classes()
    const cards = wrapper.findAll('.sc-card')
    expect(cards.map((c) => c.attributes('data-category'))).toEqual(['travel', 'car', 'scooter', 'health', 'life'])
    const z = cards.map((c) => Number(c.element.style.zIndex))
    expect(z).toEqual([...z].sort((a, b) => a - b)) // 後進場的在上層
    const delays = cards.map((c) => parseFloat(c.element.style.getPropertyValue('--delay')))
    expect(delays.every((d, i) => i === 0 || d - delays[i - 1] >= 0.5)).toBe(true) // 每層間隔 ≥ 0.5s
    expect(root()).not.toContain('is-done')
    expect(cards[0].attributes('tabindex')).toBe('-1')

    vi.advanceTimersByTime(100)
    await nextTick()
    expect(root()).toContain('is-stacked')
    expect(root()).not.toContain('is-scatter')

    vi.advanceTimersByTime(3000) // 3.1s：仍在逐層堆疊
    await nextTick()
    expect(root()).not.toContain('is-scatter')

    vi.advanceTimersByTime(1300) // 4.4s
    await nextTick()
    expect(root()).toContain('is-scatter')
    expect(root()).not.toContain('is-done')

    vi.advanceTimersByTime(2300) // 6.7s
    await nextTick()
    expect(root()).toContain('is-done')
    expect(wrapper.find('.sc-card').attributes('tabindex')).toBe('0')
    wrapper.unmount()
  })

  it('clicking the life card goes to the life quote page', async () => {
    vi.useFakeTimers()
    const { wrapper, router } = await mountShowcase()
    vi.advanceTimersByTime(7000)
    await nextTick()
    await wrapper.find('[data-category="life"]').trigger('click')
    vi.useRealTimers()
    await flushPromises()
    await new Promise((r) => setTimeout(r, 0))
    expect(router.currentRoute.value.path).toBe('/quote/life')
    wrapper.unmount()
  })

  it('reduced motion shows the finished state immediately', async () => {
    window.matchMedia = (q) => ({ matches: q.includes('prefers-reduced-motion'), addEventListener() {}, removeEventListener() {} })
    const { wrapper } = await mountShowcase()
    expect(wrapper.find('[data-testid="showcase"]').classes()).toContain('is-done')
    wrapper.unmount()
  })

  it('wide screens with hover use the scatter layout; others use the compact grid', async () => {
    window.matchMedia = (q) => ({ matches: q.includes('min-width: 1024px'), addEventListener() {}, removeEventListener() {} })
    let { wrapper } = await mountShowcase()
    expect(wrapper.find('[data-testid="showcase"]').classes()).not.toContain('sc-compact')
    wrapper.unmount()
    delete window.matchMedia
    ;({ wrapper } = await mountShowcase())
    expect(wrapper.find('[data-testid="showcase"]').classes()).toContain('sc-compact')
    wrapper.unmount()
  })

  it('home keeps the three sections below the showcase with their links', async () => {
    const { wrapper } = await setup('/')
    for (const t of ['不用反覆填資料、切換頁面', '精選方案比價', '先免費比較，再決定要不要付費']) expect(wrapper.text()).toContain(t)
    expect(wrapper.text()).not.toContain('產險類別導覽')
    expect(wrapper.find('a[href="/checkout/car"]').exists()).toBe(true)
    expect(wrapper.findAll('a[href="/select"]').length).toBeGreaterThanOrEqual(2)
    wrapper.unmount()
  })
})

describe('health and life insurance', () => {
  it('select page shows all six categories', async () => {
    const { wrapper } = await setup('/select')
    for (const name of ['汽車險', '機車險', '旅平險', '住宅火險', '醫療險', '壽險']) expect(wrapper.text()).toContain(name)
    wrapper.unmount()
  })

  it('health flow: conditions → compare (life insurers only) → recommend → decision', async () => {
    const { wrapper, router } = await setup('/quote/health')
    const text = () => wrapper.text()
    await wrapper.find('#insuredAge').setValue('35')
    await wrapper.find('#occupationClass').setValue('1')
    await wrapper.find('form').trigger('submit')
    await settle()
    await wrapper.find('input[aria-label="預算上限"]').setValue('15000')
    await wrapper.find('form').trigger('submit')
    await settle()
    await wrapper.findAll('button.chip-check').find((b) => b.text().includes('有家人要照顧')).trigger('click')
    await wrapper.findAll('[role="radio"]')[1].trigger('click')
    await wrapper.find('form').trigger('submit')
    await settle()

    expect(router.currentRoute.value.path).toBe('/compare/health')
    expect(text()).toContain('住院醫療雜費')
    expect(text()).toContain('估算')
    const companyLabels = wrapper.findAll('label').map((l) => l.text()).filter((t) => /(人壽|產險)$/.test(t.trim()))
    expect(companyLabels.length).toBeGreaterThan(0)
    expect(companyLabels.every((t) => t.trim().endsWith('人壽'))).toBe(true)

    await go(router, '/recommend/health')
    expect(text()).toContain('最適合您')
    expect(wrapper.findAll('article').length).toBe(3)

    await go(router, '/decision/health?plans=health-chaoyang-basic,health-chaoyang-plus')
    expect(text()).toContain('住院開刀')
    expect(text()).toContain('保障差異摘要')
    wrapper.unmount()
  })

  it('life decision page simulates a death claim capped at the sum insured', async () => {
    localStorage.setItem('iw.conditions', JSON.stringify({ life: { basics: { insuredAge: 35, smoker: 'no', termYears: '20' }, budgetMin: null, budgetMax: 20000, requiredCoverages: [], lifestyle: ['family'], riskLevel: 'mid', completed: true } }))
    const { wrapper } = await setup('/decision/life?plans=life-chaoyang-term10,life-chaoyang-family')
    expect(wrapper.text()).toContain('疾病身故')
    expect(wrapper.text()).toContain('NT$3,000,000') // 300 萬保額方案以保額為上限
    expect(wrapper.text()).toContain('豁免保費') // 差異摘要：只有其中一個方案含豁免保費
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

describe('AI assistant conversational recommendation', () => {
  const dialog = (w) => w.find('[aria-label="AI 比價助手"]')
  async function tapQuick(w, label) {
    const btn = dialog(w).findAll('[data-testid="assistant-quick"] button').find((b) => b.text().includes(label))
    expect(btn, `quick reply ${label}`).toBeTruthy()
    await btn.trigger('click')
    await settle()
  }
  async function type(w, text) {
    await dialog(w).find('input[aria-label="輸入問題"]').setValue(text)
    await dialog(w).find('form').trigger('submit')
    await settle()
  }

  it('home "問AI助手" opens the assistant and asks for the insurance type without leaving home', async () => {
    const { wrapper, router } = await setup('/')
    expect(wrapper.find('[data-testid="showcase-start"]').exists()).toBe(false)
    expect(wrapper.find('[data-testid="showcase-slogan"]').text()).toBe('不知道怎麼選？AI助手幫你選')
    await wrapper.find('[data-testid="showcase-ask-ai"]').trigger('click')
    await settle()
    expect(dialog(wrapper).exists()).toBe(true)
    expect(dialog(wrapper).text()).toContain('想找哪一種保險')
    expect(router.currentRoute.value.path).toBe('/')
    expect(wrapper.find('[data-testid="showcase-self-compare"]').attributes('href')).toBe('/select')
    wrapper.unmount()
  })

  it('completes a car recommendation in the chat, shares conditions with compare, and keeps the conversation', async () => {
    const { wrapper, router } = await setup('/select')
    await wrapper.find('button[aria-label="開啟 AI 助手"]').trigger('click')
    await settle()
    await tapQuick(wrapper, '幫我挑保險')
    await tapQuick(wrapper, '汽車險')
    await type(wrapper, '35歲')
    await type(wrapper, '3')
    await type(wrapper, '80')
    expect(dialog(wrapper).text()).toContain('預算上限')
    await tapQuick(wrapper, '以內')
    await tapQuick(wrapper, '車體損失險')
    await tapQuick(wrapper, '完成')
    await tapQuick(wrapper, '平衡')
    const cards = dialog(wrapper).findAll('[data-testid="assistant-plans"] li')
    expect(cards).toHaveLength(3)
    expect(cards[0].text()).toMatch(/NT\$/)

    const link = dialog(wrapper).findAll('a').find((a) => a.text().includes('查看完整比較'))
    await link.trigger('click')
    await settle()
    expect(router.currentRoute.value.path).toBe('/compare/car')
    expect(dialog(wrapper).exists()).toBe(false)
    expect(wrapper.text()).not.toContain('尚未輸入條件')

    await wrapper.find('button[aria-label="開啟 AI 助手"]').trigger('click')
    await settle()
    expect(dialog(wrapper).findAll('[data-testid="assistant-plans"] li')).toHaveLength(3)
    wrapper.unmount()
  })

  it('shows the hint bubble again after the assistant is closed or the hint is dismissed', async () => {
    const wait = async (ms) => {
      await new Promise((r) => setTimeout(r, ms))
      await settle()
    }
    const hint = (w) => w.find('[data-testid="assistant-hint"]')
    const { wrapper, router } = await setup('/select')
    expect(hint(wrapper).exists()).toBe(false)
    await wait(1600)
    expect(hint(wrapper).text()).toContain('不知道怎麼選？AI助手幫你選')

    // 點提示 → 開啟助手並開始對話；開著時不顯示提示
    await hint(wrapper).find('button').trigger('click')
    await settle()
    expect(dialog(wrapper).text()).toContain('想找哪一種保險')
    expect(hint(wrapper).exists()).toBe(false)

    // 關閉助手後提示會再出現
    await dialog(wrapper).find('button[aria-label="關閉"]').trigger('click')
    await wait(1600)
    expect(hint(wrapper).exists()).toBe(true)

    // 按關閉只隱藏目前頁面，換頁後再出現
    await wrapper.find('button[aria-label="關閉提示"]').trigger('click')
    await settle()
    expect(hint(wrapper).exists()).toBe(false)
    await go(router, '/glossary')
    await wait(1600)
    expect(hint(wrapper).exists()).toBe(true)
    wrapper.unmount()
  }, 15000)
})
