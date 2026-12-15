const assess = require('./model')
const clothes = ['轻装', '毛衣长裤', '厚冬装'],
  activity = ['静坐', '办公', '站立轻活']
function defaults(out) {
  return { out, t: out ? 5 : 18, v: out ? 3 : 0.1, h: 50, d: 0, clo: 1, met: 1.1 }
}
function init(out = false) {
  return { s: defaults(out), changed: {}, base: null, show: false, help: false }
}
function fields(s) {
  const simple = [
    ['t', '空气温度', '°C', s.out ? -50 : -10, 50, 0.5],
    ['h', '相对湿度', '%', 0, 100, 1],
    ['v', s.out ? '10 米风速' : '相对风速', 'm/s', 0, s.out ? 20 : 1.5, s.out ? 0.1 : 0.05],
    ['d', '辐射温差', '°C', s.out ? -30 : -15, s.out ? 70 : 15, 1],
  ]
  if (!s.out)
    simple.push(
      ['clo', '衣着', 'clo', 0, 2, 1, clothes, [0.5, 1, 1.4]],
      ['met', '活动', 'met', 0, 2, 1, activity, [1, 1.1, 1.6]],
    )
  return simple.map(([key, name, unit, min, max, step, labels, options]) => {
    let n = s[key],
      index = options ? options.indexOf(n) : 0
    return {
      key,
      name,
      unit,
      min,
      max,
      step,
      labels: labels || null,
      options: options || null,
      index,
      n,
      count: Math.round((max - min) / step),
      pos: Math.round((n - min) / step),
      text:
        (key === 'd' && n > 0 ? '+' : '') + n + (unit === '°C' || unit === '%' ? '' : ' ') + unit,
    }
  })
}
function update(st, key, pos) {
  const f = fields(st.s).find((x) => x.key === key)
  if (!f || !Number.isFinite(pos)) return
  const i = Math.min(f.count, Math.max(0, Math.round(pos)))
  st.s[key] = f.options ? f.options[i] : Number((f.min + i * f.step).toFixed(2))
  st.changed[key] = true
}
function action(st, key) {
  if (key === 'reset') Object.assign(st, init(st.s.out))
  if (key === 'show' || key === 'help') st[key] = !st[key]
  if (key === 'pin') st.base = st.base ? null : { ...st.s }
  if (key === 'restore' && st.base) {
    st.s = { ...st.base }
    st.changed = { ...st.saved }
  }
  if (key === 'pin' && st.base) st.saved = { ...st.changed }
}
const format = (x, out) => x.toFixed(out ? 1 : 2) + (out ? '°C' : '')
function info(s) {
  const r = assess(s),
    { out, t, d, h, v } = s,
    x = r.value,
    model = out ? 'UTCI' : 'PMV'
  let level, title, score, why
  if (r.valid) {
    if (out) {
      const i = [-40, -27, -13, 0, 9, 26, 32, 38, 46, Infinity].findIndex((n) => x <= n)
      level = Math.sign(i - 5)
      title = [
        '极端寒冷',
        '严寒',
        '很冷',
        '寒冷',
        '微冷',
        '无热应激',
        '偏热',
        '炎热',
        '酷热',
        '极端酷热',
      ][i]
    } else {
      level = Math.abs(x) <= 0.5 ? 0 : Math.sign(x)
      title =
        x < -1.5 ? '寒冷' : level < 0 ? '偏冷' : level === 0 ? '舒适' : x > 1.5 ? '炎热' : '偏热'
    }
    score = model + '  ' + format(x, out)
    const nextClo = level > 0 ? 0.5 : s.clo === 1.4 ? 1 : 1.4
    const change = out ? { v: 0.5 } : { clo: nextClo }
    const alt = assess({ ...s, ...change })
    const cond = out
      ? '10 米风速降到 0.5 m/s'
      : nextClo === 0.5
        ? '换成轻装'
        : nextClo === 1
          ? '换成毛衣长裤'
          : '换成厚冬装'
    why =
      alt.valid && (out ? v > 0.5 : s.clo !== nextClo)
        ? '其他输入不变，若' + cond + '，' + model + ' 约为 ' + format(alt.value, out) + '。'
        : out
          ? '风速、湿度和周围的热辐射会共同影响户外体感。'
          : '衣着、活动量和周围表面温度都会影响散热。'
    const cause = out
      ? v > 1 && level < 0
        ? '风会加快身体散热。'
        : d > 0
          ? '周围热辐射增加了热负荷。'
          : ''
      : d < -2
        ? '较冷的表面会增加辐射散热。'
        : level < 0 && s.met <= 1.1
          ? '久坐时身体产热较少。'
          : level > 0 && s.clo >= 1
            ? '较厚的衣物不利于散热。'
            : ''
    why = cause + why
  } else {
    level = r.direction || (t <= 10 ? -1 : t >= 30 ? 1 : 0)
    title =
      level < 0
        ? t <= 10
          ? '气温很低'
          : '明显偏冷'
        : level > 0
          ? t >= 30
            ? '气温很高'
            : '明显偏热'
          : '暂不判断'
    score = model + '  暂不估算'
    why = r.reason + '。' + (level ? '仅给出防护提示。' : '请核对参数后再试。')
  }
  const severe = level < 0 && (out ? x <= -13 || t <= 0 : t <= 10 || t + d <= 0)
  const tip =
    level < 0
      ? severe
        ? '先到温暖的地方'
        : out
          ? '穿好防风外套'
          : d < -2
            ? '先离开冷窗边'
            : v > 0.25
              ? '避开直吹的风'
              : s.clo < 1.4
                ? '加一层保暖衣物'
                : '换到暖和的位置'
      : level > 0
        ? '到阴凉处休息'
        : r.valid
          ? '保持现在的穿着'
          : '先核对环境读数'
  const detail =
    level < 0
      ? severe
        ? '换掉潮湿衣物，用干衣和毯子保暖。'
        : out
          ? '护住手和耳朵，尽量走避风的路线。'
          : '穿上厚袜和拖鞋，减少脚底接触冷地面。'
      : level > 0
        ? '减少活动，适量补水，避开热源。'
        : r.valid
          ? '如果手脚仍觉得冷，可以单独加暖。'
          : '以实际感受为先，明显不适时离开当前环境。'
  return {
    title,
    score,
    tip,
    detail,
    why,
    level,
    tone: level < 0 ? 'cold' : level > 0 ? 'hot' : 'mild',
    stat: r.valid
      ? out
        ? '标准人群等效温度'
        : '预计不满意率 ' + Math.round(r.ppd) + '%'
      : '超出适用范围',
    model,
  }
}
function view(st) {
  const { s, changed, base, show, help } = st,
    fs = fields(s),
    out = s.out,
    r = info(s)
  const diffs = base
    ? fs.filter((f) => base[f.key] !== f.n).map((f) => f.name + ' ' + base[f.key] + ' → ' + f.text)
    : []
  const a = base && assess(base),
    b = assess(s)
  const delta = a && a.valid && b.valid ? b.value - a.value : null
  const untouched = fs.filter((f) => !changed[f.key]).map((f) => f.name)
  return {
    ...r,
    out,
    show,
    help,
    pinned: !!base,
    example: untouched.length === fs.length,
    summary: (out ? '室外' : '室内') + '  ·  ' + s.t + '°C',
    fs: fs.map((f, i) => ({ ...f, assumed: !changed[f.key], hidden: i > 2 && !show })),
    assumption:
      untouched.length === fs.length
        ? '当前为示例，可按实际情况调整。'
        : untouched.length
          ? '示例值 · ' + untouched.join('、')
          : '全部参数已调整',
    tr: '平均辐射温度 ' + (s.t + s.d) + '°C，按气温加温差计算。冷窗可试负值，日晒可试正值。',
    context: out
      ? '使用天气预报中距地 10 米的风速。UTCI 假设标准步行和自适应衣着。'
      : '相对风速包含身体移动产生的气流。静坐无明显风时可先用 0.1 m/s。',
    before: base ? info(base).score : '',
    diff: diffs.join('，') || '调整一个参数，看看结果如何变化。',
    delta: delta === null ? '' : (delta > 0 ? '+' : '') + format(delta, out),
    boundary: out
      ? 'UTCI 是标准环境下的等效温度。气温 −50 至 50°C，10 米风速 0.5–17 m/s，辐射温差 −30 至 70°C，水汽分压 ≤5 kPa。9°C 以上至 26°C 为无热应激。衣物湿透与空气湿度是两件事。'
      : 'PMV 预测群体平均冷热感，0 为中性，±0.5 内标为舒适。PPD 是预计不满意的人群比例。适用气温 10–30°C、平均辐射温度 10–40°C、相对风速 0–1 m/s、水汽分压 ≤2.7 kPa、衣着 0–2 clo、活动 0.8–4 met、PMV ±2 以内。假设稳态、无外功。',
  }
}
module.exports = { init, update, action, view, fields, info }
