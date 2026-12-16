const fs = require('node:fs')
const read = (p) => fs.readFileSync(p, 'utf8')
const js = ['polynomial', 'model', 'climate', 'hours', 'guide']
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
  ['night', 'desk', 'walk'].map((a) => [
    a,
    'data:image/jpeg;base64,' + fs.readFileSync('mini/art/' + a + '.jpg').toString('base64'),
  ]),
)
const css = read('mini/pages/guide/index.wxss')
  .replace(/^page/, 'body')
  .replace(/([0-9]+)rpx/g, (_, x) => Number(x) / 32 + 'rem')
// Compile the controlled subset used in our WeChat template. No user content is evaluated.
const value = (s) => s.replace(/\{\{([^}]+)\}\}/g, (_, expr) => '${' + expr + '}')
let w = read('mini/pages/guide/index.wxml')
  .replace(
    /<slider [^>]+\/>/,
    '<input id="meter" class="meter" type="range" min="-10" max="45" step="1" aria-label="室温" value="{{n}}">',
  )
  .replace(/<image [^>]+\/>/, '<img src="{{artwork[art]}}" alt="" class="picture">')
  .replace(/ wx:key="[^"]+"/g, '')
  .replace(/ bindtap="tap"/g, '')
  .replace(
    /<button wx:for="\{\{(\w+)\}\}"([^>]+)>(.*?)<\/button>/g,
    (_, field, attrs, text) =>
      '${' +
      field +
      '.map((item,index)=>`<button' +
      value(attrs) +
      '>' +
      value(text) +
      '</button>`).join("")}',
  )
  .replace(/wx:if="\{\{([^}]+)\}\}"/g, (_, expr) => '${(' + expr + ')?"":"hidden"}')
  .replace(/<(\/?)view/g, '<$1div')
  .replace(/<(\/?)text/g, '<$1span')
const keys = Object.keys(require('../../mini/guide').view(require('../../mini/guide').init()))
const template = 'function markup({' + keys.join(',') + '}){return `' + value(w) + '`}'
const html =
  '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>知温 · 杭州冬日</title><style>' +
  css +
  read('v2/web/style.css') +
  '</style><main></main><dialog id="calculator"><button id="back">← 返回保暖指南</button><iframe title="体感计算器"></iframe></dialog><script>/*' +
  read('mini/LICENSE.txt') +
  '*/\nconst modules={},require=k=>modules[k],artwork=' +
  JSON.stringify(art) +
  ', calculatorData="' +
  fs.readFileSync('知温.html').toString('base64') +
  '";\n' +
  js +
  ';\n' +
  template +
  ';\n' +
  read('v2/web/ui.js') +
  '</script></html>'
fs.writeFileSync('v2/知温·杭州.html', html)
