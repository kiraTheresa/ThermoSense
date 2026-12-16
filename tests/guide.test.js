const { test } = require('node:test')
const a = require('node:assert/strict')
const g = require('../mini/guide')
const { execFileSync } = require('node:child_process')
const vm = require('node:vm'),
  fs = require('node:fs')
test('Hangzhou at 18:00 and local clinical boundaries stay separate', () => {
  const s = g.init()
  const v = g.view(s)
  a.equal(v.city, '杭州')
  a.equal(v.kind, '离线示例')
  a.equal(s.room, null)
  a.match(v.weather.compare, /低 4.2°C/)
  a.match(v.weather.estimate, /-3°C/)
  g.apply(s, 'feel', 1)
  a.match(g.view(s).body, /床单/)
  g.apply(s, 'next')
  a.match(g.view(s).body, /冷/)
  g.apply(s, 'temp', 3)
  g.apply(s, 'save')
  g.apply(s, 'feel', 4)
  a.match(g.view(s).title, /温暖/)
  g.apply(s, 'scene', 2)
  a.equal(g.view(s).alert, false)
  g.apply(s, 'scene', 1)
  a.equal(g.view(s).alert, true)
  g.apply(s, 'clear')
  a.equal(g.view(s).alert, false)
})
test('each choice has a path and each scene retains its own answers', () => {
  for (let scene = 0; scene < 3; scene++)
    for (let i = 0; i < 5; i++) {
      const s = g.init()
      g.apply(s, 'scene', scene)
      g.apply(s, 'feel', i)
      const v = g.view(s)
      a.ok(v.title && v.body && v.answer)
      if (i < 4) {
        g.apply(s, 'next')
        a.notEqual(g.view(s).body, v.body)
        g.apply(s, 'next')
        a.equal(g.view(s).done, true)
        g.apply(s, 'again')
        a.equal(g.view(s).answer, false)
        g.apply(s, 'feel', i)
        g.apply(s, 'better')
        a.match(g.view(s).title, /暖和/)
      }
      g.apply(s, 'scene', (scene + 1) % 3)
      a.equal(g.view(s).choice, -1)
      g.apply(s, 'scene', scene)
      a.equal(g.view(s).choice, i)
    }
})
function response() {
  const time = new Date(Date.now() + 28800000).toISOString().slice(0, 16)
  const date = new Date(Date.now() + 32 * 3600000).toISOString().slice(0, 10)
  return {
    utc_offset_seconds: 28800,
    current_units: { wind_speed_10m: 'm/s', temperature_2m: '°C' },
    daily_units: { temperature_2m_min: '°C' },
    current: { time, temperature_2m: 4, relative_humidity_2m: 65, wind_speed_10m: 2 },
    daily: { time: [date], temperature_2m_min: [2] },
  }
}
test('missing or stale responses cannot overwrite the displayed weather', async () => {
  const s = g.init(),
    render = () => {}
  await g.refresh(s, async () => response(), render)
  a.ok(g.view(s).live)
  const old = s.live
  await g.refresh(s, async () => ({}), render)
  a.equal(s.live, old)
  a.equal(s.fail, true)
  const r = response()
  r.current.time = '1999-12-15T18:00'
  a.throws(() => g.parse(r))
  let finish
  const pending = g.refresh(
    s,
    () =>
      new Promise((r) => {
        finish = r
      }),
    render,
  )
  g.apply(s, 'city', 3)
  finish(response())
  await pending
  a.equal(s.live, null)
  a.equal(g.view(s).city, '武汉')
  a.match(g.view(s).weather.compare, /低 7.7°C/)
})
test('ten calendar sets, leap year, bounds, no missing values', () => {
  a.equal(g.cities.length, 10)
  a.equal(g.norm('2024-03-01'), g.norm('2023-03-01'))
  for (const city of g.cities) {
    a.equal(city.normal.length, 365)
    a.ok(city.normal.every(Number.isFinite))
    for (const date of ['2024-02-29', '2024-12-31', '2025-01-01']) {
      const r = g.weather(city, { ...city.snapshot, date, time: date + 'T23:00' })
      a.doesNotMatch(JSON.stringify(r), /NaN|undefined/)
    }
  }
})
const dir =
  '/Applications/wechatwebdevtools.app/Contents/Resources/app.asar.unpacked/node_modules/wcc-exec/'
test(
  'WeChat compilers render the real page and dispatch choice and follow-up',
  { skip: !fs.existsSync(dir) },
  () => {
    const compile = (file, ext) =>
      execFileSync(dir + file, ['./pages/guide/index.' + ext], { cwd: 'mini', encoding: 'utf8' })
    a.match(compile('wcsc', 'wxss'), /weatherTip/)
    const ctx = { window: {}, console }
    vm.runInNewContext(compile('wcc', 'wxml'), ctx)
    const render = ctx.$gwx('./pages/guide/index.wxml')
    let page
    global.Page = (p) => {
      page = p
    }
    global.wx = { pageScrollTo: () => {} }
    try {
      require('../mini/pages/guide/index')
      page.setData = (d) => Object.assign(page.data, d)
      page.onLoad()
      function tree() {
        const flat = []
        function walk(n) {
          if (!n) return
          flat.push(n)
          ;(n.children || []).forEach(walk)
        }
        walk(render(page.data))
        return flat
      }
      function press(key, i) {
        const node = tree().find(
          (n) =>
            n.attr && n.attr['data-key'] === key && (i === undefined || Number(n.attr['data-i']) === i),
        )
        a.ok(node, key)
        page[node.attr.bindtap]({ currentTarget: { dataset: { key, i: node.attr['data-i'] } } })
      }
      const has = (t) =>
        a.ok(
          tree().some((n) => typeof n === 'string' && n.includes(t)),
          t,
        )
      has('哪里最冷')
      press('feel', 1)
      has('给身下多铺一层')
      press('next')
      has('冷墙')
      press('scene', 2)
      has('4.2°C')
      press('choose')
      press('city', 3)
      has('7.7°C')
      press('scene', 1)
      press('edit')
      page.slide({ detail: { value: 3 } })
      press('save')
      has('先到温暖的地方')
    } finally {
      delete global.wx
      delete global.Page
    }
  },
)
test('one room, two responses and no fabricated sensor readings', () => {
  const s = g.init()
  g.apply(s, 'temp', 21)
  g.apply(s, 'save')
  g.apply(s, 'feel', 1)
  a.match(g.view(s).title, /多铺/)
  g.apply(s, 'feel', 4)
  a.match(g.view(s).title, /按自己的感觉/)
  g.apply(s, 'scene', 2)
  g.apply(s, 'city', 7)
  g.apply(s, 'scene', 0)
  a.equal(s.room, 21)
  g.apply(s, 'clear')
  a.equal(s.room, null)
})
