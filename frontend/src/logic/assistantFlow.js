// AI 助手對話式推薦（ai-assistant，design D1）
// 純函式狀態機：依類別資料產生問題，逐步收集條件，條件齊全後輸出與條件輸入頁相同格式的條件物件。
// 原型為規則式；之後改接 LLM 時由後端產生回覆，回傳格式不變（見 services/api.js assistantChat）。

import { CATEGORY_KEYWORDS } from './assistant'
import { validateBasics, validateBudget } from './validate'
import { money } from './format'
import { RISK_OPTIONS } from '@/services/mock/categories'

export const RECOMMEND_RE = /(推薦|適合|哪個好|怎麼選|如何選|幫我選|幫我挑|挑保險|建議)/
const CANCEL_RE = /^(取消|不用了|結束|離開)$/
const RESTART_RE = /(重新開始|重來|重新選)/
const SKIP_RE = /(略過|跳過|都可以|不用|沒有|不知道|隨便)/
const RISK_WORDS = { low: /(保守|省錢|便宜)/, mid: /(平衡|中間|普通|兼顧)/, high: /(保障優先|高保障|保障高|完整)/ }

const clone = (v) => JSON.parse(JSON.stringify(v))
const toNumber = (s) => Number(String(s).replace(/,/g, ''))
const NUM = '(\\d[\\d,]*)'

export function startFlow() {
  return { active: true, categoryId: null, basics: {}, budgetMax: null, requiredCoverages: null, riskLevel: null, reuseDecided: false }
}

/** 目前要問的步驟 */
export function currentStep(state, ctx) {
  if (!state.categoryId) return 'category'
  const cat = ctx.categories.find((c) => c.id === state.categoryId)
  if (!state.reuseDecided && ctx.saved?.[state.categoryId]?.completed) return 'reuse'
  const field = cat.conditionFields.find((f) => state.basics[f.key] === undefined)
  if (field) return 'field:' + field.key
  if (state.budgetMax == null) return 'budget'
  if (state.requiredCoverages == null) return 'coverages'
  if (!state.riskLevel) return 'risk'
  return 'done'
}

/** 與 QuoteView 存的條件格式相同 */
export function buildConditions(state) {
  return {
    basics: { ...state.basics },
    budgetMin: null,
    budgetMax: state.budgetMax,
    requiredCoverages: [...(state.requiredCoverages || [])],
    lifestyle: [],
    riskLevel: state.riskLevel,
  }
}

function budgetPresets(cat) {
  const [lo, hi] = cat.defaultBudget
  const round = (n) => (n >= 1000 ? Math.round(n / 1000) * 1000 : Math.round(n / 100) * 100)
  return [...new Set([round(lo), round((lo + hi) / 2), round(hi)])]
}

const periodWord = (cat) => ({ year: '每年', trip: '每趟', month: '每月' })[cat.premiumPeriod] || ''

/** 產生目前步驟的問題與快速回覆 */
export function question(state, ctx) {
  const step = currentStep(state, ctx)
  const cat = ctx.categories.find((c) => c.id === state.categoryId)
  const cancel = { label: '取消', value: 'cmd:cancel' }
  if (step === 'category') {
    return { text: '想找哪一種保險呢？', quick: [...ctx.categories.map((c) => ({ label: c.name, value: 'cat:' + c.id })), cancel] }
  }
  if (step === 'reuse') {
    return {
      text: `您之前填過${cat.name}的條件，要直接沿用嗎？`,
      quick: [{ label: '沿用上次條件', value: 'cmd:reuse' }, { label: '重新回答', value: 'cmd:fresh' }, cancel],
    }
  }
  if (step.startsWith('field:')) {
    const f = cat.conditionFields.find((x) => x.key === step.slice(6))
    if (f.type === 'select') return { text: `請問${f.label}？`, quick: [...f.options.map((o) => ({ label: o.label, value: 'opt:' + o.value })), cancel] }
    return { text: `請問${f.label}？（${f.min}–${f.max} ${f.unit}，直接輸入數字即可）`, quick: [cancel] }
  }
  if (step === 'budget') {
    return {
      text: `${periodWord(cat)}保費預算上限大約多少？（也可以直接輸入金額）`,
      quick: [...budgetPresets(cat).map((n) => ({ label: `${money(n)} 以內`, value: 'budget:' + n })), cancel],
    }
  }
  if (step === 'coverages') {
    return {
      text: '有沒有一定要包含的保障？可以多選，選好按「完成」；沒有特別需求就按「略過」。',
      quick: [...cat.coverages.map((c) => ({ label: c.label, value: c.key, multi: true })), { label: '完成', value: 'cov:done' }, { label: '略過', value: 'cov:' }],
    }
  }
  if (step === 'risk') {
    return { text: '最後，您比較在意哪一點？', quick: [...RISK_OPTIONS.map((o) => ({ label: `${o.label}（${o.desc}）`, value: 'risk:' + o.id })), cancel] }
  }
  return { text: '', quick: [] }
}

function validField(cat, f, v) {
  const err = validateBasics({ conditionFields: [f] }, { [f.key]: v })
  return err[f.key] || null
}

/** 從一句話中擷取多個資訊（只填尚未取得的欄位）；回傳 { notes, errors } */
function extract(state, text, ctx) {
  const notes = []
  const errors = []
  if (!state.categoryId) {
    const id = Object.entries(CATEGORY_KEYWORDS).find(([, kws]) => kws.some((k) => text.includes(k)))?.[0]
    if (id && ctx.categories.some((c) => c.id === id)) {
      state.categoryId = id
      notes.push(ctx.categories.find((c) => c.id === id).name)
    }
  }
  const cat = ctx.categories.find((c) => c.id === state.categoryId)
  if (!cat) return { notes, errors }

  // 數字＋單位：30歲、3年、80萬、30坪、5天（同類別內單位唯一者才擷取）
  const units = cat.conditionFields.filter((f) => f.type === 'number').map((f) => f.unit)
  for (const f of cat.conditionFields) {
    if (f.type !== 'number' || state.basics[f.key] !== undefined) continue
    if (units.filter((u) => u === f.unit).length > 1) continue
    const unit = f.unit === '萬元' ? '萬' : f.unit
    const m = text.match(new RegExp(NUM + '\\s*' + unit))
    if (!m) continue
    const v = toNumber(m[1])
    const err = validField(cat, f, v)
    if (err) errors.push(err)
    else {
      state.basics[f.key] = v
      notes.push(`${f.label} ${v} ${f.unit}`)
    }
  }
  // 選項文字（例如「不吸菸」「30 年」）
  for (const f of cat.conditionFields) {
    if (f.type !== 'select' || state.basics[f.key] !== undefined) continue
    const o = [...f.options].sort((a, b) => b.label.length - a.label.length).find((x) => text.includes(x.label.split('（')[0]))
    if (o) {
      state.basics[f.key] = o.value
      notes.push(`${f.label}：${o.label}`)
    }
  }
  if (state.budgetMax == null) {
    const m = text.match(new RegExp('預算\\D{0,4}' + NUM)) || text.match(new RegExp(NUM + '\\s*(元|塊)'))
    if (m) {
      const v = toNumber(m[1])
      const err = validateBudget({ budgetMin: null, budgetMax: v }).budgetMax
      if (err) errors.push(err)
      else {
        state.budgetMax = v
        notes.push(`預算 ${money(v)}`)
      }
    }
  }
  return { notes, errors }
}

/** 以目前步驟解讀答案（快速回覆值或純文字）；回傳 { ok, note, error } */
function answer(state, step, input, ctx) {
  const cat = ctx.categories.find((c) => c.id === state.categoryId)
  const value = input.value || ''
  const text = (input.text || '').trim()

  if (step === 'category') {
    const id = value.startsWith('cat:') ? value.slice(4) : ctx.categories.find((c) => text && (c.name.includes(text) || text.includes(c.name)))?.id
    if (!id) return { ok: false }
    state.categoryId = id
    return { ok: true, note: ctx.categories.find((c) => c.id === id).name }
  }
  if (step === 'reuse') {
    if (value === 'cmd:reuse' || /(沿用|好|是|對)/.test(text)) return { ok: true, reuse: true }
    if (value === 'cmd:fresh' || /(重新|不要|否)/.test(text)) {
      state.reuseDecided = true
      return { ok: true }
    }
    return { ok: false }
  }
  if (step.startsWith('field:')) {
    const f = cat.conditionFields.find((x) => x.key === step.slice(6))
    if (f.type === 'select') {
      const v = value.startsWith('opt:') ? value.slice(4) : f.options.find((o) => o.value === text || o.label === text || (text && o.label.includes(text)))?.value
      if (v === undefined) return { ok: false, error: `請從選項中選擇${f.label}` }
      state.basics[f.key] = v
      return { ok: true, note: `${f.label}：${f.options.find((o) => o.value === v).label}` }
    }
    const m = text.match(new RegExp(NUM))
    if (!m) return { ok: false, error: `請輸入${f.label}（數字）` }
    const v = toNumber(m[1])
    const err = validField(cat, f, v)
    if (err) return { ok: false, error: err }
    state.basics[f.key] = v
    return { ok: true, note: `${f.label} ${v} ${f.unit}` }
  }
  if (step === 'budget') {
    const m = value.startsWith('budget:') ? [null, value.slice(7)] : text.match(new RegExp(NUM))
    if (!m) return { ok: false, error: '請輸入預算金額（數字）' }
    const v = toNumber(m[1])
    const err = validateBudget({ budgetMin: null, budgetMax: v }).budgetMax
    if (err) return { ok: false, error: err }
    state.budgetMax = v
    return { ok: true, note: `預算 ${money(v)}` }
  }
  if (step === 'coverages') {
    if (value.startsWith('cov:')) {
      const keys = value.slice(4).split(',').filter((k) => cat.coverages.some((c) => c.key === k))
      state.requiredCoverages = keys
      return { ok: true, note: keys.length ? '必要保障：' + keys.map((k) => cat.coverages.find((c) => c.key === k).label).join('、') : '保障不限' }
    }
    const keys = cat.coverages.filter((c) => text.includes(c.label)).map((c) => c.key)
    if (keys.length || SKIP_RE.test(text)) {
      state.requiredCoverages = keys
      return { ok: true, note: keys.length ? '必要保障：' + keys.map((k) => cat.coverages.find((c) => c.key === k).label).join('、') : '保障不限' }
    }
    return { ok: false }
  }
  if (step === 'risk') {
    const id = value.startsWith('risk:') ? value.slice(5) : Object.entries(RISK_WORDS).find(([, re]) => re.test(text))?.[0]
    if (!id) return { ok: false, error: '請選擇保守省錢、平衡或保障優先' }
    state.riskLevel = id
    return { ok: true, note: RISK_OPTIONS.find((o) => o.id === id).label }
  }
  return { ok: false }
}

/**
 * 推進一回合
 * @param {object|null} prev  目前的對話狀態（null 代表開始新對話）
 * @param {{ text?: string, value?: string }} input
 * @param {{ categories: object[], terms?: object[], saved?: Record<string, object> }} ctx
 * @returns {{ state: object|null, reply: { text: string, quick: object[] }, result?: { categoryId: string, conditions: object, reused: boolean } }}
 */
export function nextTurn(prev, input, ctx) {
  const text = String(input.text || '').trim()
  const value = input.value || ''

  if (value === 'cmd:cancel' || CANCEL_RE.test(text)) {
    return { state: null, reply: { text: '好的，已取消推薦。想再找保險時，按「幫我挑保險」或直接問我就可以。', quick: [{ label: '幫我挑保險', value: 'cmd:start' }] } }
  }

  let state = prev?.active ? clone(prev) : startFlow()
  const lead = []
  if (prev?.active && (value === 'cmd:restart' || value === 'cmd:start' || RESTART_RE.test(text))) {
    state = startFlow()
    lead.push('好的，我們重新開始。')
  }

  const step = currentStep(state, ctx)
  let progressed = false
  let error = null
  const notes = []

  // 1. 先依目前步驟解讀答案
  if (value || text) {
    const a = answer(state, step, { text, value }, ctx)
    if (a.reuse) {
      const conditions = clone(ctx.saved[state.categoryId])
      return { state: null, reply: { text: '好的，沿用您上次的條件，以下是最適合您的方案：', quick: [] }, result: { categoryId: state.categoryId, conditions, reused: true } }
    }
    if (a.ok) {
      progressed = true
      if (a.note) notes.push(a.note)
    } else error = a.error || null
  }
  // 2. 再從整句話擷取其他資訊（「我30歲想找醫療險，預算8000」）
  if (text && !value) {
    const ex = extract(state, text, ctx)
    if (ex.notes.length) {
      progressed = true
      error = null
      notes.push(...ex.notes)
    }
    if (ex.errors.length && !progressed) error = ex.errors[0]
  }

  if (!progressed && prev?.active && !lead.length) {
    // 3. 沒有答到題目：若是術語問題先回答，再重問
    const term = (ctx.terms || []).find((t) => text.includes(t.name.replace(/（.*）/, '')) || text.includes(t.name))
    if (term) lead.push(`「${term.name}」：${term.short}`)
    else lead.push(error || '抱歉，我沒有看懂這個回答。')
  } else if (!progressed && error) {
    lead.push(error)
  }
  if (notes.length) lead.push('已記錄：' + notes.join('、'))

  if (currentStep(state, ctx) === 'done') {
    return { state: null, reply: { text: [...lead, '條件齊全了！以下是依您的條件推薦的前 3 名方案：'].join('\n'), quick: [] }, result: { categoryId: state.categoryId, conditions: buildConditions(state), reused: false } }
  }
  const q = question(state, ctx)
  return { state, reply: { text: [...lead, q.text].join('\n'), quick: q.quick } }
}
