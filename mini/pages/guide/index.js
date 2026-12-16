const g = require('../../guide')
const get = (url) =>
  new Promise((resolve, reject) =>
    wx.request({
      url,
      timeout: 9000,
      success: (r) => (r.statusCode === 200 ? resolve(r.data) : reject()),
      fail: reject,
    }),
  )
Page({
  data: g.view(g.init()),
  onLoad() {
    this.st = g.init()
  },
  onShow() {
    if (this.st && this.st.live) this.render()
  },
  onUnload() {
    this.st.request++
  },
  render(reveal = false) {
    this.setData(g.view(this.st), () => {
      if (!reveal || !this.data.answer || typeof wx.createSelectorQuery !== 'function') return
      const q = wx.createSelectorQuery().in(this)
      q.select('.result').boundingClientRect()
      q.selectViewport().scrollOffset()
      q.exec(([box, scroll]) => {
        if (!box || !scroll) return
        const height = wx.getWindowInfo().windowHeight
        const offset = box.top < 0 ? box.top - 14 : Math.max(0, box.bottom + 16 - height)
        if (offset) wx.pageScrollTo({ scrollTop: Math.max(0, scroll.scrollTop + offset), duration: 160 })
      })
    })
  },
  tap(e) {
    const { key, i } = e.currentTarget.dataset
    if (key === 'calc') {
      wx.navigateTo({ url: '/pages/home/index' })
      return
    }
    if (key === 'refresh') {
      if (!this.st.loading) g.refresh(this.st, get, () => this.render())
      return
    }
    g.apply(this.st, key, Number(i))
    this.render(['feel', 'next', 'better', 'save'].includes(key))
    if (key === 'scene') wx.pageScrollTo({ scrollTop: 0, duration: 180 })
  },
  slide(e) {
    g.apply(this.st, 'temp', Number(e.detail.value))
    this.setData({ n: this.st.n })
  },
})
