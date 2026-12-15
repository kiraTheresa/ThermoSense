const { test } = require('node:test'),
  assert = require('node:assert/strict'),
  vm = require('node:vm'),
  fs = require('node:fs'),
  path = require('node:path')
const { execFileSync } = require('node:child_process')
const dir =
  process.env.WX_COMPILER ||
  '/Applications/wechatwebdevtools.app/Contents/Resources/app.asar.unpacked/node_modules/wcc-exec'
test('WeChat WCC + WCSC and compiled view interaction', { skip: !fs.existsSync(dir) }, () => {
  const compile = (cmd, file) =>
    execFileSync(path.join(dir, cmd), [file], { cwd: 'mini', encoding: 'utf8' })
  assert.match(compile('wcsc', './app.wxss'), /wx-button/)
  const ctx = { window: {}, console }
  vm.runInNewContext(compile('wcc', './pages/home/index.wxml'), ctx)
  const render = ctx.$gwx('./pages/home/index.wxml')
  let page
  global.Page = (def) => (page = def)
  require('../mini/pages/home/index')
  delete global.Page
  page.setData = (data) => Object.assign(page.data, data)
  page.onLoad()
  const nodes = () => {
    let list = []
    function visit(n) {
      if (n && typeof n === 'object') {
        list.push(n)
        ;(n.children || []).forEach(visit)
      }
    }
    visit(render(page.data))
    return list
  }
  const find = (key, attr, val) => {
    const node = nodes().find(
      (n) =>
        n.attr && n.attr['data-key'] === key && (!attr || String(n.attr[attr]) === String(val)),
    )
    assert.ok(node, key + ' ' + attr)
    return node
  }
  const tap = (key, attr, val) => {
    const { attr: a } = find(key, attr, val)
    page[a.bindtap]({ currentTarget: { dataset: { key, by: a['data-by'], pos: a['data-pos'] } } })
  }
  const slide = (key, value) => {
    const n = find(key, 'max', page.data.fs.find((x) => x.key === key).count)
    page[n.attr.bindchange]({ currentTarget: { dataset: { key } }, detail: { value } })
  }
  const has = (str) =>
    assert.ok(
      JSON.stringify(nodes().map((n) => n.children?.filter((x) => typeof x === 'string'))).includes(
        str,
      ),
      str,
    )
  has('偏冷')
  slide('t', 26)
  has('先到温暖的地方')
  tap('reset')
  tap('show')
  tap('pin')
  tap('clo', 'data-pos', 2)
  has('舒适')
  has('+0.63')
  tap('restore')
  has('偏冷')
  tap('out')
  slide('h', 0)
  tap('pin')
  slide('h', 100)
  has('+2.9°C')
  tap('t', 'data-by', 1)
  has('5.5°C')
  tap('help')
  has('水汽分压')
  tap('in')
  has('18°C')
})
test('every registered WeChat page has its config, script, markup and style', () => {
  const app = require('../mini/app.json')
  for (const page of app.pages) {
    for (const ext of ['js', 'wxml', 'json', 'wxss'])
      assert.ok(fs.existsSync('mini/' + page + '.' + ext))
    JSON.parse(fs.readFileSync('mini/' + page + '.json', 'utf8'))
  }
})

test('compact navigation follows edits and returns to product name', () => {
  let title, page
  global.wx = { setNavigationBarTitle: (data) => { title = data.title } }
  global.Page = (def) => { page = def }
  try {
    delete require.cache[require.resolve('../mini/pages/home/index')]
    require('../mini/pages/home/index')
    page.setData = (data) => Object.assign(page.data, data)
    page.onLoad()
    assert.equal(title, 'ThermoSense')
    page.onPageScroll({ scrollTop: 230 })
    assert.equal(title, '偏冷 · PMV  -1.05')
    page.tap({ currentTarget: { dataset: { key: 't', by: 1 } } })
    assert.equal(title, '偏冷 · PMV  -0.93')
    page.tap({ currentTarget: { dataset: { key: 'reset' } } })
    assert.equal(title, '偏冷 · PMV  -1.05')
    page.onPageScroll({ scrollTop: 0 })
    assert.equal(title, 'ThermoSense')
  } finally {
    delete global.wx
    delete global.Page
  }
})
