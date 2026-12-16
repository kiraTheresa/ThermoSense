const q = (x) => document.querySelector(x)
function tap(k, i) {
  const el = q('[data-key="' + k + '"]' + (i == null ? '' : '[data-i="' + i + '"]'))
  if (!el || el.closest('[hidden]')) throw Error('Missing ' + k + ' ' + i)
  el.click()
}
function check(s) {
  if (!document.body.innerText.includes(s)) throw Error('Missing ' + s + ' ' + document.body.innerText)
}
function temp(n) {
  tap('edit')
  const m = q('#meter')
  m.value = n
  m.dispatchEvent(new Event('input', { bubbles: true }))
  tap('save')
}
function testStep(i) {
  switch (i) {
    case 0:
      check('背下发凉')
      check('低 4.2°C')
      break
    case 1:
      tap('feel', 1)
      check('给身下多铺一层')
      break
    case 2:
      tap('next')
      check('冷墙')
      break
    case 3:
      tap('better')
      check('暖和些')
      tap('again')
      tap('feel', 0)
      check('袜子')
      break
    case 4:
      temp(3)
      check('先到温暖')
      check('120')
      break
    case 5:
      temp(18)
      tap('feel', 4)
      check('按自己的感觉')
      break
    case 6:
      tap('scene', 1)
      tap('feel', 1)
      check('脚和冷地面')
      break
    case 7:
      tap('scene', 2)
      check('往年此时平均 7.7°C')
      check('约 -3°C')
      break
    case 8:
      tap('feel', 1)
      check('换掉湿衣物')
      break
    case 9:
      tap('choose')
      tap('city', 3)
      check('比往年同期最低温低 7.7°C')
      tap('more')
      check('ERA5')
      break
    case 10:
      tap('scene', 0)
      check('按自己的感觉')
      tap('calc')
      if (!q('dialog').open) throw Error('dialog')
      break
    case 11:
      if (!q('iframe').contentDocument.body.innerText.includes('偏冷')) throw Error('frame')
      q('#back').click()
      tap('edit')
      tap('clear')
      check('没测室温')
      break
  }
  if (document.documentElement.scrollWidth > innerWidth + 1) throw Error('overflow at ' + innerWidth)
  window.scrollTo(0, 0)
  return innerWidth + ' OK step ' + i
}
