// 保費估算：以方案基準保費 × 依使用者條件計算的係數（design D4）
// 回傳金額四捨五入到十位數。沒有條件時回傳基準保費，且 estimated=false。

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))
const num = (v, fallback) => (v === '' || v == null || Number.isNaN(Number(v)) ? fallback : Number(v))

function carFactor(plan, b) {
  const age = num(b.driverAge, 35)
  let f = age < 25 ? 1.4 : age < 30 ? 1.15 : age >= 65 ? 1.2 : 1
  const vehicleRelated = plan.coverages.collision || plan.coverages.theft
  if (vehicleRelated) {
    const value = num(b.carValue, 80)
    const carAge = num(b.carAge, 3)
    f *= 0.5 + 0.5 * clamp(value / 80, 0.4, 4)
    f *= carAge > 10 ? 0.75 : carAge > 5 ? 0.88 : 1
  }
  return f
}

function scooterFactor(plan, b) {
  const age = num(b.riderAge, 30)
  const cc = { 50: 0.8, 125: 1, 250: 1.6 }[b.engineCc] ?? 1
  let f = cc * (age < 25 ? 1.3 : age >= 65 ? 1.15 : 1)
  if (plan.coverages.theft && num(b.scooterAge, 2) > 5) f *= 0.85
  return f
}

function travelFactor(plan, b) {
  const days = clamp(num(b.tripDays, 5), 1, 180)
  const dest = { asia: 1, western: 1.6, other: 1.3 }[b.destination] ?? 1
  const age = num(b.travelerAge, 30)
  const ageF = age >= 70 ? 1.8 : age >= 65 ? 1.5 : age < 12 ? 0.8 : 1
  return Math.pow(days / 5, 0.85) * dest * ageF
}

function fireFactor(plan, b) {
  const area = clamp(num(b.area, 30), 5, 200)
  const buildingAge = num(b.buildingAge, 15)
  const insuresBuilding = !!plan.coverages.fire
  let f = 0.4 + 0.6 * (area / 30)
  if (insuresBuilding && buildingAge > 30) f *= 1.15
  return f
}

function healthFactor(plan, b) {
  const age = num(b.insuredAge, 35)
  const ageF = age < 18 ? 0.8 : age < 30 ? 0.85 : age < 40 ? 1 : age < 50 ? 1.35 : age < 60 ? 1.8 : 2.4
  const occF = { 1: 1, 2: 1, 3: 1.1, 4: 1.25, 5: 1.5, 6: 1.8 }[b.occupationClass] ?? 1
  return ageF * occF
}

function lifeFactor(plan, b) {
  const age = num(b.insuredAge, 35)
  // 定期壽險保費隨年齡大致呈指數成長：35 歲為基準，每多 1 歲約 +7%
  const ageF = Math.pow(1.07, clamp(age, 20, 70) - 35)
  const smokeF = b.smoker === 'yes' ? 1.4 : 1
  const termF = { 10: 0.8, 20: 1, 30: 1.3 }[b.termYears] ?? 1
  return ageF * smokeF * termF
}

const FACTORS = { car: carFactor, scooter: scooterFactor, travel: travelFactor, fire: fireFactor, health: healthFactor, life: lifeFactor }

/**
 * @param {object} plan 方案
 * @param {object|null} basics 條件輸入步驟一的基本資料
 * @returns {{ amount: number, estimated: boolean, basis: string }}
 */
export function estimatePremium(plan, basics) {
  if (!basics || Object.keys(basics).length === 0) {
    return { amount: plan.basePremium, estimated: false, basis: '基準費率（未輸入個人條件）' }
  }
  const fn = FACTORS[plan.categoryId]
  const factor = fn ? fn(plan, basics) : 1
  return {
    amount: Math.round((plan.basePremium * factor) / 10) * 10,
    estimated: true,
    basis: '依您輸入的條件，以基準費率乘上年齡、車價／坪數、職業類別、吸菸與否等係數估算',
  }
}

/** 方案所有已涵蓋項目的保險金額加總（用於「保障額度」篩選與排序） */
export function totalCoverage(plan) {
  return Object.values(plan.coverages).reduce((sum, c) => sum + (c?.amount || 0), 0)
}
