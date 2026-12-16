const cities = require('./climate')
const hours = require('./hours')
const assess = require('./model')
const scenes = [
  {
    name: '准备睡觉',
    art: 'night',
    headline: ['盖着厚被子，', '还是冷？'],
    prompt: '躺下后，哪里最冷？',
    options: [
      [
        '脚一直凉',
        '先把脚暖起来',
        '换双干燥、宽松的袜子，把被尾两侧收好，留出脚趾活动的空间。',
        '看看褥子够不够厚',
        '如果脚底贴着床面就发凉，把一条干毯子铺到床单下，试试身下多一层的感觉。',
      ],
      [
        '背下发凉',
        '给身下多铺一层',
        '把干燥的毛毯铺平，放在床单下，让肩背和腰都能压在上面。',
        '换到远离冷墙的一侧',
        '检查床垫和床单有没有发潮。如果靠墙那侧特别冷，先往里挪一挪。',
      ],
      [
        '肩颈进风',
        '把肩膀盖严实',
        '让被子顺着肩膀贴下来，别蒙住口鼻。摸一下窗边，看看是否有风直吹床头。',
        '调整枕头和床头的位置',
        '把枕头移开冷窗或漏风的墙缝。门窗关不严，可以请宿管报修。',
      ],
      [
        '全身都冷',
        '先到暖和的地方',
        '请室友陪你到供暖较好的房间。换掉潮湿衣物，裹上干毯，别靠躺着硬熬。',
        '请身边的人一起帮忙',
        '如果仍然暖不起来，尽快寻求医疗帮助。联系宿管检查供暖，今晚优先换到暖处休息。',
      ],
    ],
  },
  {
    name: '坐在桌前',
    art: 'desk',
    headline: ['坐了一会儿，', '手脚就凉？'],
    prompt: '哪儿最影响你做事？',
    options: [
      [
        '手指发凉',
        '先暂停打字',
        '到暖处把袖口收好，戴上干手套。手指麻木、发白或持续疼痛时别揉搓，尽快就医。',
        '把位置挪出风口',
        '看一下桌子是否紧挨冷窗，试着换到房间内侧。手指仍发麻就先别继续工作。',
      ],
      [
        '脚底冷',
        '把脚和冷地面隔开',
        '换上干袜和厚底包跟拖鞋，在脚下铺块干燥防滑的垫子。',
        '给腿也盖一层',
        '把毯子搭在膝盖和小腿上。坐得久了，可以起来走动一会儿。',
      ],
      [
        '背后有风',
        '把椅子移开半步',
        '先离开窗缝或风口。坐到房间内侧，看看后背是不是舒服些。',
        '检查门窗是否漏风',
        '把没关严的窗扣好，保留必要通风。窗框有明显缝隙就联系宿管。',
      ],
      [
        '全身都冷',
        '先换到有暖气的空间',
        '把外套穿上，到更暖的自习室或公共区域，等身体暖和了再继续。',
        '今天别在冷屋里硬扛',
        '请人陪你，联系宿管处理供暖。到了暖处仍无法回暖，请尽快就医。',
      ],
    ],
  },
  {
    name: '出门在外',
    art: 'walk',
    headline: ['外面有多冷，', '怎么穿？'],
    prompt: '你现在是什么感觉？',
    options: [
      [
        '风吹得冷',
        '先找一段背风的路',
        '穿上防风外层，扣好领口和袖口，护住耳朵和手。不要在风口久等。',
        '进室内歇一会儿',
        '到有暖气的店里或候车室，等身体暖起来再出发。',
      ],
      [
        '衣服湿了',
        '先避雨，换掉湿衣物',
        '尽快到温暖干燥的室内，换上干衣和干袜。空气湿度无法说明衣服湿到什么程度。',
        '找人帮你拿干衣物',
        '联系同伴，裹上干毯保暖。持续无法回暖时尽快就医。',
      ],
      [
        '手脚冰凉',
        '先护住手脚',
        '进入暖处，换干袜、戴上手套。避免直接用高温热源烤手脚。',
        '缩短在外停留的时间',
        '请同伴接应。手脚麻木、皮肤发白或持续疼痛时要尽快就医。',
      ],
      [
        '全身都冷',
        '先进入温暖的室内',
        '暂停行程，尽快避风避雨，换掉湿衣，找人陪你。',
        '别独自继续赶路',
        '在暖处仍无法回暖，请尽快寻求医疗帮助。',
      ],
    ],
  },
]
const danger = '受冷后若出现说话含糊、意识混乱、异常困倦或呼吸变慢，立即拨打 120，让人陪同。'
const source =
  '活动量、衣着和附近的冷窗都会影响散热。WHO《住房与健康指南》将 18°C 作为寒冷季节一般人群的住房保暖参考，有些人需要更暖。个人感受优先。'
const weatherSource =
  'Open-Meteo 天气模型 · ERA5-Land 1991–2020。取同一日期前后各 3 天共 210 个样本，按北京时间计算。杭州按相同整点比较，其他城市比较次日最低温。UTCI 假设辐射温度等于气温、标准步行及自适应衣着。'
const fmt = (n) => Number(n.toFixed(1)) + '°C'
function norm(day) {
  const m = +day.slice(5, 7),
    d = +day.slice(8, 10)
  return Math.min(364, Math.floor((Date.UTC(2001, m - 1, d) - Date.UTC(2001, 0, 1)) / 86400000))
}
function weather(city, s) {
  const hz = city.name === '杭州'
  const ref = hz
    ? hours[norm(s.time.slice(0, 10))][Number(s.time.slice(11, 13))]
    : city.normal[norm(s.date)]
  const value = hz ? s.t : s.low
  const diff = Number((value - ref).toFixed(1))
  const exact = s.time.slice(14,16)==='00'
  const context = hz ? (exact?'同一时刻':s.time.slice(11,13)+'时') : '同期最低温'
  const compare =
    diff === 0
      ? '与往年' + context + '持平'
      : '比往年' + context + (diff < 0 ? '低 ' : '高 ') + fmt(Math.abs(diff))
  const r = assess({ ...s, out: true, d: 0 })
  const date = s.date.slice(5).replace('-', ' 月 ') + ' 日'
  const title = (hz ? '室外气温 ' : date + '预报最低 ') + fmt(value)
  const estimate = r.valid ? '室外等效温度约 ' + fmt(r.value) : '室外等效温度暂不可估算'
  const expl =
    (hz
      ? (exact?'往年此时平均 ':'往年'+context+'平均 ') + fmt(ref) + '。' + date + '预报最低 ' + fmt(s.low)
      : '往年同期最低温平均 ' + fmt(ref) + '。预报时刻气温 ' + fmt(s.t)) + '。'
  const unit = r.valid ? r.value : s.t
  const advice =
    unit <= -13
      ? '严寒，尽量减少外出，提前找好能取暖的地方。'
      : unit <= 0
        ? '风里很冷，穿防风外套，戴好手套再出门。'
        : unit <= 9
          ? '户外偏冷，带件挡风的外套。'
          : unit <= 26
            ? '按自己的感受穿衣，留意风雨变化。'
            : '室外偏热，注意避晒和补水。'
  return {
    title,
    compare,
    estimate,
    expl,
    advice,
    wind: '相对湿度 ' + s.h + '% · 10 米风速 ' + s.v + ' m/s',
    cold: r.valid ? r.value <= 9 : s.t <= 9,
    hot: r.valid ? r.value > 26 : s.t > 26,
    severe: s.t <= 0 || (r.valid && r.value <= -13),
  }
}
function url(city) {
  return (
    'https://api.open-meteo.com/v1/forecast?latitude=' +
    city.lat +
    '&longitude=' +
    city.lon +
    '&timezone=Asia%2FShanghai&daily=temperature_2m_min&current=temperature_2m,relative_humidity_2m,wind_speed_10m&wind_speed_unit=ms&past_days=1&forecast_days=2'
  )
}
function parse(data, now = Date.now()) {
  const c = data.current,
    d = data.daily
  if (
    data.utc_offset_seconds !== 28800 ||
    data.current_units.wind_speed_10m !== 'm/s' ||
    data.current_units.temperature_2m !== '°C' ||
    data.daily_units.temperature_2m_min !== '°C'
  )
    throw Error('units')
  const time = Date.parse(c.time + ':00+08:00')
  if (!Number.isFinite(time) || time > now + 900000 || now - time > 7200000) throw Error('time')
  const date = new Date(time + 32 * 3600000).toISOString().slice(0, 10)
  const s = {
    time: c.time,
    date,
    low: d.temperature_2m_min[d.time.indexOf(date)],
    t: c.temperature_2m,
    h: c.relative_humidity_2m,
    v: c.wind_speed_10m,
  }
  if (
    ![s.t, s.low, s.h, s.v].every(Number.isFinite) ||
    s.v < 0 ||
    s.h < 0 ||
    s.h > 100 ||
    Math.abs(s.t) > 80 ||
    Math.abs(s.low) > 80
  )
    throw Error('values')
  return s
}
function init() {
  return {
    scene: 0,
    city: 2,
    feel: [-1, -1, -1],
    stage: [0, 0, 0],
    room: null,
    edit: false,
    n: 18,
    loading: false,
    fail: false,
    more: false,
    choose: false,
    live: null,
    request: 0,
  }
}
function apply(st, key, i) {
  const scene = st.scene
  if (key === 'scene' && scenes[i]) {
    st.scene = i
    st.choose = false
    st.more = false
    st.edit = false
  }
  if (key === 'feel' && Number.isInteger(i) && i >= 0 && i <= 4) {
    st.feel[scene] = i
    st.stage[scene] = 0
  }
  if (key === 'next') st.stage[scene] = Math.min(2, st.stage[scene] + 1)
  if (key === 'better') st.stage[scene] = 3
  if (key === 'again') {
    st.feel[scene] = -1
    st.stage[scene] = 0
  }
  if (['more', 'edit', 'choose'].includes(key)) st[key] = !st[key]
  if (key === 'edit') st.n = st.room === null ? 18 : st.room
  if (key === 'temp' && Number.isFinite(i)) st.n = Math.max(-10, Math.min(45, Math.round(i)))
  if (key === 'save' || key === 'clear') {
    st.room = key === 'save' ? st.n : null
    st.edit = false
    st.stage[0] = st.stage[1] = 0
  }
  if (key === 'city' && cities[i]) {
    st.city = i
    st.choose = false
    st.request++
    st.fail = false
    st.loading = false
    st.live = null
    st.stage[2] = 0
  }
}
async function refresh(st, get, render) {
  const id = ++st.request
  st.loading = true
  st.fail = false
  render()
  try {
    const next = parse(await get(url(cities[st.city])))
    if (st.request === id) {
      st.live = next
      st.stage[2] = 0
    }
  } catch (e) {
    if (st.request === id) st.fail = true
  } finally {
    if (st.request === id) {
      st.loading = false
      render()
    }
  }
}
function view(st) {
  const scene = scenes[st.scene],
    out = st.scene === 2,
    city = cities[st.city],
    live = st.live
  const sample = live || city.snapshot,
    w = weather(city, sample)
  const choice = st.feel[st.scene],
    stage = st.stage[st.scene],
    room = st.room
  const selected = choice >= 0,
    ok = choice === 4
  const coldRoom = !out && room !== null && room < 18
  const fresh = live && Math.abs(Date.now() - Date.parse(live.time + ':00+08:00')) < 7200000
  const severe = out ? fresh && w.severe : room !== null && room <= 10
  const hot = out ? fresh && w.hot : room !== null && room >= 30
  const row = scene.options[choice] || []
  let title = row[1],
    body = row[2],
    badge = '先试这一步'
  if (stage === 1) {
    title = row[3]
    body = row[4]
    badge = '换个办法'
  }
  if (stage === 2) {
    title = '请人陪你去暖处'
    body = '别再独自忍着。换到温暖干燥的地方，如果仍然无法回暖，尽快就医。'
    badge = '仍然很冷'
  }
  if (stage === 3) {
    title = '暖和些就好'
    body = '记住刚才对你有用的办法。如果又觉得冷，随时可以重新选。'
    badge = '现在好些了'
  }
  if (ok) {
    title = coldRoom ? '感觉还好，也留意室温' : '按自己的感觉来'
    body = coldRoom
      ? '如果打算久待或睡觉，尽量提高室温，准备一层随时能加的衣物。'
      : out
        ? '留意风雨和衣服是否干燥，出发前再看看最新预报。'
        : '现在舒服就先保持。夜里变冷时，把干燥的备用毯子放在伸手可及的地方。'
    badge = '你的感受'
  }
  if (severe) {
    title = '先到温暖的地方'
    body =
      '请人陪你，换掉潮湿衣物，裹好干毯。' +
      (out ? '先暂停室外行程。' : '联系宿管检查供暖，今晚尽量换到暖处休息。')
    badge = '低温提醒'
  }
  if (hot) {
    title = '先离开闷热的环境'
    body = '到通风凉爽的地方休息，核对读数。环境很热却持续发冷或身体不适，请及时就医。'
    badge = '高温提醒'
  }
  const alert = !!(severe || hot)
  const known = room !== null
  const brief = !known
    ? '没测室温也可以先选感受。'
    : coldRoom
      ? '比冬季住房参考温度 18°C 低 ' + fmt(18 - room) + '。'
      : hot
        ? '室温较高，注意通风和降温。'
        : '达到 18°C 参考值，仍可能觉得冷。'
  return {
    out,
    scene: st.scene,
    sceneName: scene.name,
    art: scene.art,
    lead: scene.headline[0],
    headline: scene.headline[1],
    prompt: scene.prompt,
    names: scenes.map((x) => x.name),
    choices: scene.options.map((x) => x[0]).concat('我觉得还好'),
    choice,
    selected,
    answer: selected || alert,
    alert,
    tag: badge,
    title: title || '',
    body: body || '',
    feedback: selected && !ok && !alert && stage < 2,
    done: selected && !alert && (ok || stage >= 2),
    danger,
    known,
    roomLabel: known ? '室温 ' + fmt(room) : '补充室温',
    brief,
    edit: st.edit,
    n: st.n,
    more: st.more,
    city: city.name,
    cityIndex: st.city,
    cities: cities.map((x) => x.name),
    choose: st.choose,
    weather: w,
    live: !!live,
    stamp: sample.time.replace('T', ' '),
    loading: st.loading,
    fail: st.fail,
    kind: live ? (fresh ? '近期天气' : '历史数据') : '离线示例',
    expanded: out ? weatherSource : source,
    hot: !!hot,
  }
}
module.exports = { init, apply, view, refresh, parse, weather, url, cities, norm }
