const app = require('./guide')
const st = app.init()
const main = document.querySelector('main')
const dialog = document.querySelector('dialog')
function render() {
  const key = document.activeElement?.dataset?.key
  const index = document.activeElement?.dataset?.i
  main.innerHTML = markup(app.view(st))
  main.querySelectorAll('button').forEach((b) => {
    const { key: k, i } = b.dataset
    if (['feel', 'scene', 'city'].includes(k))
      b.setAttribute('aria-pressed', b.matches('.chosen,.tabOn'))
    if (key && k === key && i === index) b.focus({ preventScroll: true })
  })
  const result = main.querySelector('.result')
  result.setAttribute('aria-live', 'polite')
}
async function fetchWeather(url) {
  const control = new AbortController()
  const timeout = setTimeout(() => control.abort(), 9500)
  try {
    const r = await fetch(url, {
      signal: control.signal,
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
    })
    if (!r.ok) throw Error('weather')
    return await r.json()
  } finally {
    clearTimeout(timeout)
  }
}
main.addEventListener('click', (e) => {
  const b = e.target.closest('button')
  if (!b) return
  const { key, i } = b.dataset
  if (key === 'calc') {
    const frame = dialog.querySelector('iframe')
    if (!frame.srcdoc)
      frame.srcdoc = new TextDecoder().decode(
        Uint8Array.from(atob(calculatorData), (c) => c.charCodeAt(0)),
      )
    dialog.showModal()
    return
  }
  if (key === 'refresh') {
    if (!st.loading) app.refresh(st, fetchWeather, render)
    return
  }
  app.apply(st, key, Number(i))
  render()
  if (key === 'scene') window.scrollTo(0, 0)
  if (['feel', 'next', 'better', 'save'].includes(key) && !main.querySelector('.result').hidden)
    main.querySelector('.result').scrollIntoView({ block: 'nearest' })
  if (key === 'edit' && st.edit) main.querySelector('.controls').scrollIntoView({ block: 'nearest' })
})
document.querySelector('#back').onclick = () => dialog.close()
main.addEventListener('input', (e) => {
  if (e.target.id !== 'meter') return
  app.apply(st, 'temp', Number(e.target.value))
  main.querySelector('.reading').textContent = st.n + '°C'
})
render()
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && st.live) render()
})
