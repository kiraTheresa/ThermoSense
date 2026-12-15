const fs = require('node:fs')
const read = (p) => fs.readFileSync(p, 'utf8')
const js = ['polynomial', 'model', 'state']
  .map(
    (name) =>
      "modules['./" +
      name +
      "']=(()=>{const module={};" +
      read('mini/' + name + '.js') +
      ';return module.exports})()',
  )
  .join(';\n')
const art = Object.fromEntries(
  ['cold', 'mild', 'hot'].map((a) => [
    a,
    'data:image/jpeg;base64,' + fs.readFileSync('mini/art/' + a + '.jpg').toString('base64'),
  ]),
)
const css = read('mini/app.wxss')
  .replace(/^page/, 'body')
  .replace(/([0-9]+)rpx/g, (_, x) => Number(x) / 32 + 'rem')
const html =
  '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>知温 · ThermoSense</title><style>' +
  css +
  read('web/style.css') +
  '</style><main></main><script>/*' +
  read('mini/LICENSE.txt') +
  '*/\nconst modules={},require=k=>modules[k],art=' +
  JSON.stringify(art) +
  ';\n' +
  js +
  ';\n' +
  read('web/ui.js') +
  '</script></html>'
fs.writeFileSync('知温.html', html)
