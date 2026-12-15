const test = require('node:test'),
  assert = require('node:assert/strict')
const model = require('../mini/model'),
  u = require('../mini/state')
const rows = require('./reference.json')
for (const out of [false, true])
  test((out ? 'UTCI' : 'PMV / PPD') + ' vs pythermalcomfort 4.8.1', () => {
    for (const [s, v, p] of rows.filter(([s]) => s.out === out)) {
      const r = model(s)
      assert.equal(r.valid, v !== null)
      if (r.valid) {
        assert.ok(Math.abs(r.value - v) < 1e-8)
        if (!out) assert.ok(Math.abs(r.ppd - p) < 1e-8)
      }
    }
  })
test('missing inputs, cold room, vapour pressure, 10 m wind range', () => {
  for (const out of [false, true]) {
    const { s } = u.init(out)
    for (const patch of [
      { h: NaN },
      { v: -1 },
      { h: 101 },
      { d: null },
      { t: undefined },
      { t: 45, h: 90 },
    ]) {
      assert.equal(model({ ...s, ...patch }).valid, false)
    }
  }
  const room = u.init().s
  assert.equal(model({ ...room, t: 3 }).valid, false)
  assert.match(u.info({ ...room, t: 3 }).tip, /温暖/)
  const outdoor = u.init(true).s
  for (const v of [0, 0.49, 17.1]) assert.equal(model({ ...outdoor, v }).valid, false)
  for (const v of [0.5, 17]) assert.ok(model({ ...outdoor, v }).valid)
})
test('comparison and restore, explicit estimates, 5°C RH sweep', () => {
  const st = u.init(true)
  u.update(st, 'h', 0)
  u.action(st, 'pin')
  for (let h = 0; h <= 100; h++) {
    u.update(st, 'h', h)
    assert.ok(model(st.s).valid)
  }
  assert.equal(u.view(st).delta, '+2.9°C')
  u.action(st, 'restore')
  assert.equal(st.s.h, 0)
  assert.ok(!u.view(st).assumption.includes('相对湿度'))
  u.action(st, 'reset')
  assert.deepEqual(st.s, u.init(true).s)
})
test('parameter sweeps with actionable outputs and no nonfinite values', () => {
  for (const out of [false, true]) {
    const st = u.init(out)
    for (const f of u.fields(st.s)) {
      for (let i = 0; i <= (f.options ? 2 : f.count); i++) {
        u.update(st, f.key, i)
        const z = u.view(st)
        assert.ok(z.title && z.tip && z.detail && z.why)
        assert.doesNotMatch(JSON.stringify(z), /NaN|Infinity|undefined/)
      }
      u.action(st, 'reset')
    }
  }
})
