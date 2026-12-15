const { init, action, view, update, fields } = require('../../state')
Page({
  data: view(init()),
  onLoad() {
    this.states = [init(), init(true)]
    this.i = 0
    this.refresh()
  },
  refresh() {
    const data = view(this.states[this.i])
    this.setData(data)
    this.updateTitle(data)
  },
  onPageScroll({ scrollTop }) {
    const compact = scrollTop > 165
    if (this.compact !== compact) {
      this.compact = compact
      this.updateTitle(this.data)
    }
  },
  updateTitle(data) {
    const title = this.compact ? data.title + ' · ' + data.score : 'ThermoSense'
    if (this.title !== title && typeof wx !== 'undefined') {
      this.title = title
      wx.setNavigationBarTitle({ title })
    }
  },
  tap(e) {
    const { key, pos, by } = e.currentTarget.dataset,
      st = this.states[this.i]
    if (key === 'in' || key === 'out') this.i = key === 'out' ? 1 : 0
    else if (by !== undefined)
      update(st, key, fields(st.s).find((f) => f.key === key).pos + Number(by))
    else if (pos !== undefined) update(st, key, Number(pos))
    else action(st, key)
    this.refresh()
  },
  slide(e) {
    update(this.states[this.i], e.currentTarget.dataset.key, e.detail.value)
    this.refresh()
  },
})
