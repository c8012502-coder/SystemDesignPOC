// 保險類別與條件欄位定義（design D4 Category）
// showcase：首頁動畫展示卡片（order 為堆疊／散開順序，tag 為英文標籤），沒有此欄位的類別不出現在首頁動畫
// premiumPeriod：保費計價單位，條件輸入中的預算也使用同一單位

const IMG = (id, w = 800) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&q=80&w=${w}`

export const LIFESTYLE_OPTIONS = [
  { id: 'commute', label: '每日通勤' },
  { id: 'longTrip', label: '常跑長途／旅遊' },
  { id: 'overseas', label: '經常出國' },
  { id: 'family', label: '有家人要照顧' },
  { id: 'renter', label: '租屋族' },
  { id: 'outdoor', label: '喜愛戶外活動' },
]

export const RISK_OPTIONS = [
  { id: 'low', label: '保守省錢', desc: '基本保障即可，以保費為優先' },
  { id: 'mid', label: '平衡', desc: '保障與保費兼顧' },
  { id: 'high', label: '保障優先', desc: '願意多付保費換取高額保障' },
]

export const categories = [
  {
    id: 'car',
    name: '汽車險',
    showcase: { order: 1, tag: 'Auto', image: IMG('1533473359331-0135ef1b58bf') },
    tagline: '交通與責任',
    icon: 'lucide:car',
    image: IMG('1494976388531-d1058494cdd8'),
    description: '包含強制險、第三人責任險、超額責任與車體損失，讓每一次駕駛都獲得完整的財務守護。',
    highlights: ['第三人責任險（體傷／財損）', '超額責任險', '甲乙丙式車體損失險'],
    premiumPeriod: 'year',
    coverages: [
      { key: 'compulsory', label: '強制汽車責任險', term: 'compulsory' },
      { key: 'thirdPartyBodily', label: '第三人體傷責任', term: 'thirdPartyLiability' },
      { key: 'thirdPartyProperty', label: '第三人財損責任', term: 'thirdPartyLiability' },
      { key: 'excessLiability', label: '超額責任險', term: 'excessLiability' },
      { key: 'collision', label: '車體損失險', term: 'collisionTypes' },
      { key: 'theft', label: '竊盜損失險' },
      { key: 'flood', label: '颱風洪水附加險' },
    ],
    conditionFields: [
      { key: 'driverAge', label: '主要駕駛人年齡', type: 'number', min: 18, max: 85, unit: '歲', placeholder: '例如 30' },
      { key: 'carAge', label: '車齡', type: 'number', min: 0, max: 30, unit: '年', placeholder: '新車請填 0' },
      { key: 'carValue', label: '車價（新車價）', type: 'number', min: 20, max: 500, unit: '萬元', placeholder: '例如 80' },
    ],
    defaultBudget: [8000, 20000],
  },
  {
    id: 'scooter',
    name: '機車險',
    showcase: { order: 2, tag: 'Moto', image: IMG('1558981403-c5f9899a28bc') },
    tagline: '通勤與代步',
    icon: 'mdi:motorbike',
    image: IMG('1558981403-c5f9899a28bc'),
    description: '強制險之外，補足第三人責任、駕駛人傷害與失竊風險，通勤族的必備保障。',
    highlights: ['第三人責任險', '駕駛人傷害險', '機車竊盜險'],
    premiumPeriod: 'year',
    coverages: [
      { key: 'compulsory', label: '強制機車責任險', term: 'compulsory' },
      { key: 'thirdPartyBodily', label: '第三人體傷責任', term: 'thirdPartyLiability' },
      { key: 'thirdPartyProperty', label: '第三人財損責任', term: 'thirdPartyLiability' },
      { key: 'riderInjury', label: '駕駛人傷害險' },
      { key: 'theft', label: '機車竊盜險' },
      { key: 'roadside', label: '道路救援' },
    ],
    conditionFields: [
      { key: 'riderAge', label: '騎士年齡', type: 'number', min: 18, max: 85, unit: '歲', placeholder: '例如 25' },
      {
        key: 'engineCc',
        label: '排氣量',
        type: 'select',
        options: [
          { value: '50', label: '50cc 以下／電動' },
          { value: '125', label: '51–125cc' },
          { value: '250', label: '126cc 以上（重機）' },
        ],
      },
      { key: 'scooterAge', label: '車齡', type: 'number', min: 0, max: 30, unit: '年', placeholder: '新車請填 0' },
    ],
    defaultBudget: [800, 3000],
  },
  {
    id: 'travel',
    name: '旅平險',
    showcase: { order: 0, tag: 'Travel', image: IMG('1476514525535-07fb3b4ae5f1') },
    tagline: '旅遊與海外',
    icon: 'lucide:plane',
    image: IMG('1436491865332-7a61a109cc05'),
    description: '涵蓋意外身故失能、海外突發疾病、班機延誤與行李遺失，出國前一次搞定。',
    highlights: ['海外突發疾病醫療', '班機延誤／行李遺失', '24 小時緊急救援'],
    premiumPeriod: 'trip',
    coverages: [
      { key: 'accidentDeath', label: '意外身故／失能' },
      { key: 'medicalAbroad', label: '海外突發疾病醫療' },
      { key: 'flightDelay', label: '班機延誤' },
      { key: 'baggageLoss', label: '行李遺失' },
      { key: 'tripCancel', label: '旅程取消' },
      { key: 'emergencyAssist', label: '海外緊急救援' },
    ],
    conditionFields: [
      { key: 'travelerAge', label: '旅客年齡', type: 'number', min: 0, max: 85, unit: '歲', placeholder: '例如 28' },
      { key: 'tripDays', label: '旅遊天數', type: 'number', min: 1, max: 180, unit: '天', placeholder: '例如 5' },
      {
        key: 'destination',
        label: '目的地',
        type: 'select',
        options: [
          { value: 'asia', label: '日韓／東南亞' },
          { value: 'western', label: '歐美紐澳' },
          { value: 'other', label: '其他地區' },
        ],
      },
    ],
    defaultBudget: [300, 1200],
  },
  {
    id: 'fire',
    name: '住宅火險',
    tagline: '居家與財產',
    icon: 'lucide:home',
    image: IMG('1560518883-ce09059eeffa'),
    description: '住宅火災、地震基本保險與颱風洪水、竊盜、公共意外責任，守護您的家與財物。',
    highlights: ['住宅火災及地震基本保險', '颱風洪水附加險', '居家竊盜與公共意外責任'],
    premiumPeriod: 'year',
    coverages: [
      { key: 'fire', label: '住宅火災保險' },
      { key: 'earthquake', label: '住宅地震基本保險', term: 'earthquakeBasic' },
      { key: 'typhoonFlood', label: '颱風洪水附加險' },
      { key: 'theftHome', label: '居家竊盜險' },
      { key: 'publicLiability', label: '公共意外責任險', term: 'thirdPartyLiability' },
      { key: 'contents', label: '室內動產（家具家電）', term: 'underInsurance' },
    ],
    conditionFields: [
      { key: 'buildingAge', label: '屋齡', type: 'number', min: 0, max: 80, unit: '年', placeholder: '例如 15' },
      { key: 'area', label: '室內坪數', type: 'number', min: 5, max: 200, unit: '坪', placeholder: '例如 30' },
      {
        key: 'homeType',
        label: '居住身分',
        type: 'select',
        options: [
          { value: 'own', label: '自有房屋' },
          { value: 'rent', label: '租屋' },
        ],
      },
    ],
    defaultBudget: [1500, 5000],
  },
  {
    id: 'health',
    name: '醫療險',
    tagline: '住院與手術',
    icon: 'lucide:stethoscope',
    image: IMG('1576091160550-2173dba999ef'),
    showcase: { order: 3, tag: 'Health', image: IMG('1576091160550-2173dba999ef') },
    description: '實支實付補足健保不給付的病房差額、手術與住院雜費，生病住院不必擔心醫療費用。',
    highlights: ['住院醫療雜費實支實付', '手術費用（含門診手術）', '重大傷病一次給付'],
    premiumPeriod: 'year',
    coverages: [
      { key: 'roomFee', label: '住院病房費（每日）' },
      { key: 'hospitalMisc', label: '住院醫療雜費', term: 'actualExpense' },
      { key: 'surgery', label: '住院手術費' },
      { key: 'outpatientSurgery', label: '門診手術費' },
      { key: 'dailyCash', label: '住院日額（每日）' },
      { key: 'criticalIllness', label: '重大傷病一次金' },
    ],
    conditionFields: [
      { key: 'insuredAge', label: '被保險人年齡', type: 'number', min: 0, max: 75, unit: '歲', placeholder: '例如 35' },
      {
        key: 'occupationClass',
        label: '職業類別',
        type: 'select',
        options: [
          { value: '1', label: '第 1 類（內勤、學生）' },
          { value: '2', label: '第 2 類（外勤業務）' },
          { value: '3', label: '第 3 類（輕度勞力）' },
          { value: '4', label: '第 4 類（技術勞力）' },
          { value: '5', label: '第 5 類（高處、重機具）' },
          { value: '6', label: '第 6 類（高風險職業）' },
        ],
      },
    ],
    defaultBudget: [3000, 15000],
  },
  {
    id: 'life',
    name: '壽險',
    tagline: '家庭與責任',
    icon: 'lucide:heart-handshake',
    image: IMG('1609220136736-443140cffec6'),
    showcase: { order: 4, tag: 'Life', image: IMG('1609220136736-443140cffec6') },
    description: '定期壽險以較低保費換取高額身故保障，在房貸、子女教育等責任最重的階段守護家人。',
    highlights: ['身故／完全失能保險金', '意外身故加倍給付', '失能豁免保費'],
    premiumPeriod: 'year',
    coverages: [
      { key: 'death', label: '身故保險金', term: 'termLife' },
      { key: 'disability', label: '完全失能保險金' },
      { key: 'accidentalDeath', label: '意外身故附約' },
      { key: 'waiver', label: '豁免保費', term: 'premiumWaiver' },
    ],
    conditionFields: [
      { key: 'insuredAge', label: '被保險人年齡', type: 'number', min: 20, max: 70, unit: '歲', placeholder: '例如 35' },
      {
        key: 'smoker',
        label: '是否吸菸',
        type: 'select',
        options: [
          { value: 'no', label: '不吸菸' },
          { value: 'yes', label: '吸菸' },
        ],
      },
      {
        key: 'termYears',
        label: '保障年期',
        type: 'select',
        options: [
          { value: '20', label: '20 年' },
          { value: '10', label: '10 年' },
          { value: '30', label: '30 年' },
        ],
      },
    ],
    defaultBudget: [3000, 20000],
  },
]

export const PERIOD_LABEL = { year: '年繳', trip: '每趟', month: '月繳' }
