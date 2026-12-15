const { init, update, action, view, fields } = require('./state')
const states = [init(), init(true)]
let current = 0
const $ = (id) => document.getElementById(id)
const btn = (key, cls, label, attrs = '') =>
  `<button class="${cls}" data-key="${key}" ${attrs}>${label}</button>`
document.querySelector('main').innerHTML = `
<div class="shell" id="shell">
<header class="header row"><div class="brand"><div class="logo"><div class="orb"></div><div class="wave"></div></div>知温</div>
<div class="modes row">${btn('in', 'mode', '室内', 'id="indoor"')}${btn('out', 'mode', '室外', 'id="outdoor"')}</div></header>
<button id="summaryBar" class="summaryBar" hidden></button><div class="columns"><div class="left">
<section class="card">
<div class="hero">
${Object.entries(art)
  .map(([k, url]) => '<img class="scenery" alt="" id="' + k + '" src="' + url + '">')
  .join('')}
<div class="copy" aria-live="polite"><div class="kicker" id="summary"></div><div class="headline" id="title"></div><div class="score" id="score"></div><div class="stat" id="stat"></div></div></div>
<div class="advice row"><div class="hintIcon">✳</div><div class="body"><div class="strong" id="tip"></div><div class="small" id="detail"></div></div></div></section>
<section class="card explain"><div class="row between"><div class="strong">为什么？</div>${btn('pin', 'link', '', 'id="pin"')}</div>
<div class="desc" id="why"></div><div class="compare" id="compare"><div class="row between"><div class="strong" id="before"></div><div class="delta" id="delta"></div></div><div class="small" id="diff"></div>${btn('restore', 'link', '回到原值', 'id="restore"')}</div></section></div>
<section class="right card"><div class="row between"><div class="strong section">环境参数</div>${btn('reset', 'link reset', '恢复示例', 'id="reset"')}</div><div class="small assume" id="assumption"></div>
<div id="fields"></div><div class="small context" id="context"></div>${btn('show', 'more', '', 'id="more"')}</section></div>
${btn('help', 'help', '', 'id="help"')}<div class="desc note" id="boundary"></div>
<div class="footer">感到明显不适时，优先离开当前环境并及时求助。</div></div>`
function render(rebuild = false) {
  const z = view(states[current])
  $('summaryBar').textContent = z.title + '  ·  ' + z.score + '    ↑'
  $('shell').className = 'shell ' + z.tone
  for (const k of Object.keys(art)) $(k).style.opacity = k === z.tone ? '1' : '0'
  for (const key of [
    'title',
    'score',
    'stat',
    'tip',
    'detail',
    'why',
    'diff',
    'delta',
    'assumption',
    'context',
  ])
    $(key).textContent = z[key]
  $('summary').textContent = z.summary + (z.example ? ' · 示例' : '')
  $('before').textContent = '原 ' + z.before
  $('pin').textContent = z.pinned ? '结束对比' : '＋ 固定对比'
  $('compare').hidden = !z.pinned
  $('more').textContent = z.show
    ? '收起详细参数  −'
    : z.out
      ? '调整辐射温差  ＋'
      : '调整辐射、衣着和活动  ＋'
  $('help').textContent = z.model + ' 计算说明与适用范围 ' + (z.help ? '−' : '＋')
  $('boundary').hidden = !z.help
  $('boundary').textContent =
    z.boundary + ' 采用 pythermalcomfort 4.8.1 对照验证。模型仅供环境参考，无法判断个人健康状况。'
  for (const [id, v] of [
    ['indoor', !z.out],
    ['outdoor', z.out],
  ]) {
    $(id).classList.toggle('selected', v)
    $(id).setAttribute('aria-pressed', v)
  }
  $('more').setAttribute('aria-expanded', z.show)
  $('help').setAttribute('aria-expanded', z.help)
  if (rebuild)
    $('fields').innerHTML = z.fs
      .map((f) => {
        const step = (dir) =>
          btn(
            f.key,
            'step',
            dir > 0 ? '＋' : '−',
            `data-by="${dir}" aria-label="${dir > 0 ? '增加' : '减少'}${f.name}"`,
          )
        return `<div class="field" id="field-${f.key}"><div class="row between"><div class="label">${f.name}</div><div class="value" id="value-${f.key}"></div></div>
 ${f.labels ? '<div class="options row">' + f.labels.map((x, i) => btn(f.key, 'choice', x, 'data-pos="' + i + '"')).join('') + '</div>' : `<div class="row adjust">${step(-1)}<input id="${f.key}" aria-label="${f.name}" type="range" class="slider" min="0" max="${f.count}" step="1">${step(1)}</div>`}
 ${f.key === 'd' ? '<div class="small" id="tr"></div>' : ''}</div>`
      })
      .join('')
  $('tr').textContent = z.tr
  for (const f of z.fs) {
    $('field-' + f.key).hidden = f.hidden
    $('value-' + f.key).textContent = f.text
    if (f.labels)
      $('field-' + f.key)
        .querySelectorAll('button')
        .forEach((el, i) => {
          el.classList.toggle('on', i === f.index)
          el.setAttribute('aria-pressed', i === f.index)
        })
    else {
      const input = $(f.key)
      input.value = f.pos
      input.setAttribute('aria-valuetext', f.text)
      input.style.setProperty('--p', (100 * f.pos) / f.count + '%')
    }
  }
}
document.addEventListener('click', (e) => {
  const button = e.target.closest('button')
  if (!button) return
  if (button.id === 'summaryBar') {
    window.scrollTo(0, 0)
    return
  }
  const { key, by, pos } = button.dataset,
    st = states[current]
  const change = key === 'in' || key === 'out'
  if (change) current = Number(key === 'out')
  else if (by) update(st, key, fields(st.s).find((f) => f.key === key).pos + Number(by))
  else if (pos !== undefined) update(st, key, Number(pos))
  else action(st, key)
  render(change)
})
document.addEventListener('input', (e) => {
  update(states[current], e.target.id, Number(e.target.value))
  render()
})
render(true)

window.addEventListener(
  'scroll',
  () => {
    $('summaryBar').hidden = window.scrollY < 180
  },
  { passive: true },
)
