// 2026.07–12, 일반 직장가입자. table.js 열은 [월 과세급여 하한(천원), 1인 ... 11인].
globalThis.calculatePay = function (gross, exempt=200000, family=1, kids=0, rate=100) {
  const down = n => Math.floor(n/10)*10
  const base = gross-exempt
  if (![gross,exempt,family,kids,rate].every(Number.isSafeInteger) || gross>30000000 || exempt<0 || base<410000 || family<1 || family>11 || kids<0 || kids>=family || ![80,100,120].includes(rate)) throw RangeError('입력 범위 확인')
  const pension = down(Math.min(6590,Math.floor(base/1000))*47.5)
  const health = down(base*3595/100000)
  const care = down(health*1314/10000)
  const employment = down(base*9/1000)
  const row = TAX_TABLE.findLast(r=>r[0]*1000<=base)
  const extra = base<=10000000 ? 0 : base<=14000000 ? 25000+(base-10000000)*343/1000
    : base<=28000000 ? 1397000+(base-14000000)*3724/10000 : 6610600+(base-28000000)*392/1000
  const credit = kids<2 ? 20830*kids : 45830+(kids-2)*33330
  const tax = down(((row?.[family]||0)+extra-credit)*rate/100)
  const income = tax<1000 ? 0 : tax
  const local = down(income/10)
  const parts=[pension,health,care,employment,income,local]
  const total=parts.reduce((a,b)=>a+b)
  return {parts,total,gross,net:gross-total,insurance:pension+health+care+employment,taxes:income+local}
}
