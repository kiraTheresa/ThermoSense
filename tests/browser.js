const el = (id) => document.getElementById(id)
function click(id) {
  el(id).click()
}
function adjust(id, n) {
  el(id).value = String(n)
  el(id).dispatchEvent(new Event('input', { bubbles: true }))
}
function check(id, value) {
  if (!el(id).textContent.includes(value))
    throw Error(id + ' expected ' + value + ' got ' + el(id).textContent)
}
function testStep(i) {
  switch (i) {
    case 0:
      check('title', '偏冷')
      check('score', '-1.05')
      break
    case 1:
      adjust('t', 26)
      check('score', '暂不')
      check('tip', '温暖')
      break
    case 2:
      click('reset')
      click('pin')
      click('more')
      document.querySelector('[data-key=clo][data-pos="2"]').click()
      check('diff', '衣着')
      break
    case 3:
      click('restore')
      check('value-clo', '1 clo')
      click('outdoor')
      check('summary', '5°C')
      break
    case 4:
      adjust('h', 0)
      check('score', '-3.4°C')
      click('pin')
      break
    case 5:
      adjust('h', 100)
      check('score', '-0.5°C')
      check('delta', '+2.9°C')
      break
    case 6:
      click('reset')
      click('pin')
      adjust('v', 5)
      check('diff', '风速')
      break
    case 7:
      adjust('v', 0)
      check('why', '0.5')
      click('more')
      adjust('d', 100)
      click('help')
      check('boundary', 'UTCI')
      click('indoor')
      check('value-t', '18°C')
      click('reset')
      adjust('t', 94)
      check('tip', '阴凉')
      break
    case 8:
      adjust('t', 64)
      check('title', '舒适')
      break
    case 9:
      click('reset')
      document.querySelector('[data-key=t][data-by="1"]').click()
      check('value-t', '18.5°C')
      break
  }
  if (
    document.documentElement.scrollWidth > innerWidth ||
    el('stat').getBoundingClientRect().bottom >
      document.querySelector('.hero').getBoundingClientRect().bottom
  )
    throw Error('layout overflow ' + innerWidth)
  return innerWidth + ' ' + el('title').textContent + ' ' + el('score').textContent
}
