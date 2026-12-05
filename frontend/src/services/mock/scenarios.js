// 事故情境（decision-support 理賠試算）
// 每類別第 1 個情境免費，其餘為付費內容
export const scenarios = [
  { id: 'car-rearend', categoryId: 'car', name: '追撞他車', desc: '塞車時不慎追撞前車，對方車尾需修理', coverageKey: 'thirdPartyProperty', defaultLoss: 80000, free: true },
  { id: 'car-theft', categoryId: 'car', name: '車輛失竊', desc: '車輛停放路邊遭竊，30 日內未尋獲', coverageKey: 'theft', defaultLoss: 600000, free: false },
  { id: 'car-flood', categoryId: 'car', name: '颱風泡水', desc: '颱風夜停車場淹水，車輛泡水', coverageKey: 'flood', defaultLoss: 150000, free: false },
  { id: 'car-self', categoryId: 'car', name: '自撞護欄', desc: '雨天打滑自撞護欄，自己的車需修理', coverageKey: 'collision', defaultLoss: 120000, free: false },

  { id: 'scooter-pedestrian', categoryId: 'scooter', name: '撞傷行人', desc: '路口轉彎擦撞行人，對方骨折住院', coverageKey: 'thirdPartyBodily', defaultLoss: 200000, free: true },
  { id: 'scooter-fall', categoryId: 'scooter', name: '自摔受傷', desc: '雨天自摔，騎士本人受傷就醫', coverageKey: 'riderInjury', defaultLoss: 50000, free: false },
  { id: 'scooter-theft', categoryId: 'scooter', name: '機車失竊', desc: '停放騎樓遭竊，30 日內未尋獲', coverageKey: 'theft', defaultLoss: 60000, free: false },

  { id: 'travel-hospital', categoryId: 'travel', name: '海外住院', desc: '旅途中急性腸胃炎住院 3 天', coverageKey: 'medicalAbroad', defaultLoss: 300000, free: true },
  { id: 'travel-delay', categoryId: 'travel', name: '班機延誤', desc: '回程班機延誤 5 小時', coverageKey: 'flightDelay', defaultLoss: 5000, free: false },
  { id: 'travel-baggage', categoryId: 'travel', name: '行李遺失', desc: '託運行李遺失，衣物用品需重新購買', coverageKey: 'baggageLoss', defaultLoss: 20000, free: false },
  { id: 'travel-cancel', categoryId: 'travel', name: '旅程取消', desc: '出發前家人重病，需取消行程', coverageKey: 'tripCancel', defaultLoss: 40000, free: false },

  { id: 'fire-kitchen', categoryId: 'fire', name: '廚房火災', desc: '廚房起火，燒毀廚具與部分裝潢', coverageKey: 'fire', defaultLoss: 300000, free: true },
  { id: 'fire-typhoon', categoryId: 'fire', name: '颱風淹水', desc: '颱風豪雨導致一樓淹水', coverageKey: 'typhoonFlood', defaultLoss: 200000, free: false },
  { id: 'fire-burglary', categoryId: 'fire', name: '居家遭竊', desc: '出遊期間遭闖空門，筆電與家電被偷', coverageKey: 'theftHome', defaultLoss: 80000, free: false },
  { id: 'fire-leak', categoryId: 'fire', name: '漏水損及樓下', desc: '浴室管線漏水，樓下天花板需修繕', coverageKey: 'publicLiability', defaultLoss: 60000, free: false },

  { id: 'health-surgery', categoryId: 'health', name: '住院開刀', desc: '急性闌尾炎住院開刀 5 天，自費耗材與病房差額', coverageKey: 'hospitalMisc', defaultLoss: 120000, free: true },
  { id: 'health-outpatient', categoryId: 'health', name: '骨折門診手術', desc: '運動扭傷骨折，門診進行復位固定手術', coverageKey: 'outpatientSurgery', defaultLoss: 40000, free: false },
  { id: 'health-cancer', categoryId: 'health', name: '確診癌症', desc: '確診癌症並取得重大傷病證明，需長期治療', coverageKey: 'criticalIllness', defaultLoss: 800000, free: false },

  { id: 'life-death', categoryId: 'life', name: '疾病身故', desc: '家庭支柱因病身故；損失金額請填家人需要的生活費與房貸餘額', coverageKey: 'death', defaultLoss: 8000000, free: true },
  { id: 'life-disability', categoryId: 'life', name: '完全失能', desc: '重病導致完全失能、無法工作；損失金額請填需要的照護與生活費', coverageKey: 'disability', defaultLoss: 6000000, free: false },
  { id: 'life-accident', categoryId: 'life', name: '意外身故', desc: '通勤途中發生交通意外身故（計算意外身故附約額外給付）', coverageKey: 'accidentalDeath', defaultLoss: 3000000, free: false },
]
