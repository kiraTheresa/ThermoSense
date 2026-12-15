// Fanger iteration and UTCI vapour pressure adapted from pythermalcomfort 4.8.1, MIT (LICENSE.txt).
const polynomial = require('./polynomial')
function invalid(reason) {
  return { valid: false, reason }
}
function indoor(t, tr, v, h, met, clo) {
  const pa = h * 10 * Math.exp(16.6536 - 4030.183 / (t + 235))
  if (t < 10 || t > 30) return invalid('室内气温超出 10–30°C')
  if (tr < 10 || tr > 40) return invalid('平均辐射温度超出 10–40°C')
  if (v > 1) return invalid('相对风速超过 1 m/s')
  if (pa > 2700) return invalid('水汽分压超过 2.7 kPa')
  if (met < 0.8 || met > 4 || clo > 2) return invalid('活动量或衣着超出模型范围')
  const i = 0.155 * clo,
    m = 58.15 * met,
    f = i <= 0.078 ? 1 + 1.29 * i : 1.05 + 0.645 * i
  const a = t + 273,
    r = (tr + 273) / 100,
    p = i * f
  let x = (a + (35.5 - t) / (3.5 * (6.45 * i + 0.1))) / 100,
    y = 2 * x,
    hc = 0
  for (let k = 0; Math.abs(x - y) > 0.00015; k++) {
    if (k >= 150) return invalid('计算没有收敛')
    y = (x + y) / 2
    hc = Math.max(12.1 * Math.sqrt(v), 2.38 * Math.abs(100 * y - a) ** 0.25)
    x = (308.7 - 0.028 * m + 3.96 * p * (r ** 4 - y ** 4) + p * a * hc) / (100 + 100 * p * hc)
  }
  const load =
    m -
    0.00305 * (5733 - 6.99 * m - pa) -
    0.42 * Math.max(0, m - 58.15) -
    0.000017 * m * (5867 - pa) -
    0.0014 * m * (34 - t) -
    3.96 * f * (x ** 4 - r ** 4) -
    f * hc * (100 * x - a)
  const value = (0.303 * Math.exp(-0.036 * m) + 0.028) * load
  if (Math.abs(value) > 2)
    return { ...invalid('预测热感觉超出 PMV ±2 范围'), direction: Math.sign(value) }
  return {
    valid: true,
    value,
    ppd: 100 - 95 * Math.exp(-0.03353 * value ** 4 - 0.2179 * value ** 2),
  }
}
function outdoor(t, tr, v, h) {
  if (t < -50 || t > 50) return invalid('室外气温超出 −50–50°C')
  if (v < 0.5 || v > 17) return invalid('10 米风速需在 0.5–17 m/s 内')
  if (tr - t < -30 || tr - t > 70) return invalid('辐射温度与气温之差超出 −30–70°C')
  const k = t + 273.15
  const pa =
    (Math.exp(
      [
        -2836.5744, -6028.076559, 19.54263612, -0.02737830188, 0.000016261698, 7.0229056e-10,
        -1.8680009e-13,
      ].reduce((s, c, j) => s + c * k ** (j - 2), 2.7150305 * Math.log(k)),
    ) *
      h) /
    100000
  if (pa > 5) return invalid('水汽分压超过 5 kPa')
  return { valid: true, value: polynomial(t, v, tr - t, pa) }
}
function assess({ out, t, d, v, h, met, clo }) {
  if (
    typeof out !== 'boolean' ||
    ![t, d, v, h].every(Number.isFinite) ||
    v < 0 ||
    h < 0 ||
    h > 100 ||
    t < -80 ||
    t > 80 ||
    Math.abs(d) > 100 ||
    (!out && (![met, clo].every(Number.isFinite) || clo < 0))
  )
    return invalid('请检查输入')
  return out ? outdoor(t, t + d, v, h) : indoor(t, t + d, v, h, met, clo)
}
module.exports = assess
