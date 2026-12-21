import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'
import { booked, link, leaderChange, formatClock, resultAt } from '../public/top9/rules.mjs'
const require = createRequire(import.meta.url)
const ts = require('typescript')
function load(name, mocks = {}) {
  const source = readFileSync(name + '.ts', 'utf8')
  const code = ts.transpileModule(source, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
  }).outputText
  const exports = {}
  vm.runInThisContext('(function(exports,require){' + code + '\n})')(
    exports,
    (key) => mocks[key] ?? require(key),
  )
  return exports
}

const core = load('lib/top9')
const at = Date.parse('2026-12-22T21:00:00Z')
const ad = {
  id: 'A',
  name: 'Marque',
  offer: 'Découverte',
  type: 'pack',
  url: 'https://example.com/',
  video: '',
  start: at,
}
const cfg = { ...core.defaults, ads: [ad] }
test('three non-overlapping 15s passes out of 30 min, plus 10 min of exclusive banner only', () => {
  for (let i = 0; i < 1800; i++) assert.equal(!!booked([ad], at + i * 1000), i % 600 < 15)
  assert.equal(booked([ad], at - 1), undefined)
  assert.equal(booked([ad], at + 1800000), undefined)
  const premium = { ...ad, type: 'premium' }
  assert.equal(booked([premium], at + 599999), premium)
  assert.equal(booked([premium], at + 600000), undefined)
  assert.equal(formatClock(1799999), '30:00')
  assert.equal(formatClock(-1), '00:00')
})
test('invalid media, prices, links, duplicate identity and overlapping reservations are rejected', () => {
  assert.equal(core.configFrom(cfg).ads.length, 1)
  for (const price of [-1, 0, '2000', 1.5]) assert.throws(() => core.configFrom({ ...cfg, price }))
  for (const url of ['http://example.org', 'javascript:void(0)', 'https://u:p@example.org', '/live']) {
    assert.equal(link(url), '')
    assert.throws(() => core.configFrom({ ...cfg, ads: [{ ...ad, url }] }))
  }
  assert.throws(() => core.configFrom({ ...cfg, ads: [{ ...ad, video: '../wrong.mp4' }] }))
  assert.throws(() => core.configFrom({ ...cfg, ads: [ad, { ...ad, start: at + 15000 }] }))
  assert.throws(() => core.configFrom({ ...cfg, ads: [ad, { ...ad, id: 'B', start: at + 600000 }] }))
  assert.throws(() =>
    core.configFrom({ ...cfg, ads: [ad, { ...ad, id: 'B', type: 'premium', start: at + 15000 }] }),
  )
  assert.equal(core.configFrom({ ...cfg, ads: [ad, { ...ad, id: 'B', start: at + 15000 }] }).ads.length, 2)
})
test('never replay a leader on first load, a stale change or an editorial selection', () => {
  const last = { id: 'first', name: 'A' }
  const leader = { id: 'next', name: 'B', since: at, leader: true }
  assert.equal(leaderChange(null, leader, at), false)
  assert.equal(leaderChange(last, leader, at + 5000), true)
  assert.equal(leaderChange(leader, leader, at + 2000), false)
  assert.equal(leaderChange(last, { ...leader, leader: false }, at + 2000), false)
  assert.equal(leaderChange(last, leader, at + 16000), false)
})
test('official results only, no promotion into vacant ranks, no use of the sponsor', () => {
  const result = {
    at,
    standings: [
      { name: 'B', place: 2 },
      { name: 'D', place: 4 },
    ],
  }
  assert.deepEqual(resultAt(result, at), [{ name: 'B', place: 2 }])
  assert.deepEqual(resultAt(result, at + 86400000), [])
  assert.deepEqual(resultAt({ ...result, at: at - 1800000 }, at - 1800000), [])
  assert.equal(core.day(at + 7200000), '2026-12-23')
})
const data = {
  mode: 'auto',
  open: true,
  now: at,
  visitors: 100,
  visuals: {
    0: { id: 'B', text: 'B' },
    1: { id: 'A', text: 'Marque' },
    9: { id: 'sponsor', text: 'Sponsor' },
  },
  recent: [{ id: 'A', time: at }],
  competition: { current: [{ name: 'Marque', place: 1 }] },
  spots: [{ price: 5000 }, { price: 30000 }, { price: 50, blocked: true }],
  orders: [{ phone: 'private' }],
  account: 'secret',
  balance: 101,
  supportUrl: 'personal',
}
test('sanitized public model respects the actual order and an accepted ID, not the old zone index', () => {
  const spot = { ...ad, type: 'spot', start: 0 }
  const pub = core.publicBoard(data, { ...cfg, ads: [spot] }, at)
  assert.equal(pub.entry, 5000)
  assert.equal(pub.visitors, 100)
  assert.equal(pub.brands.length, 2)
  assert.equal(pub.brands[0].offer, '')
  assert.equal(pub.brands[1].offer, ad.offer)
  assert.equal(pub.brands[1].leader, true)
  assert.doesNotMatch(JSON.stringify(pub), /private|secret|personal|sponsor|balance|orders/)
  assert.equal(core.publicBoard({ ...data, open: false }, cfg, at).entry, null)
  assert.equal(core.publicBoard({ ...data, mode: 'paused' }, cfg, at).active, false)
  const moved = core.publicBoard(
    { ...data, visuals: { 1: { id: 'C', text: 'Marque' } } },
    { ...cfg, ads: [spot] },
    at,
  )
  assert.equal(moved.brands[0].url, '')
  assert.equal(
    core.publicBoard({ ...data, visuals: { 0: { id: 'B', text: 'Visuel masqué' } } }, cfg, at).brands.length,
    0,
  )
})
test('proxy keeps native links, script paths and separate classic/OBS paths without live traffic', async (t) => {
  const original = globalThis.fetch
  t.after(() => {
    globalThis.fetch = original
  })
  const paths = []
  globalThis.fetch = async (url, opts) => {
    paths.push(new URL(url).pathname)
    assert.equal(opts.cache, 'no-store')
    return new Response(
      '<html><head><script>vinext.navigationRuntime</script></head><body><a href="/live">Plateau</a><a class="stream-bid" href="/">Enchérir</a><script src="/_next/static/chunks/app.js"></script></body></html>',
      { headers: { 'content-type': 'text/html' } },
    )
  }
  const { livePage } = load('app/live/proxy-page')
  for (const page of ['market', 'stage', 'studio']) {
    const html = await (await livePage(page)).text()
    assert.ok(html.includes('data-top9-page="' + page + '"'))
    assert.match(html, /class="stream-bid" href="\/live"/)
    assert.match(html, /href="\/live\/direct"/)
    assert.match(html, /\/live-resources\/chunks\/app.js/)
    assert.doesNotMatch(await (await livePage(page, true)).text(), /\/top9\//)
  }
  assert.deepEqual(paths, ['/', '/', '/live', '/live', '/obs', '/obs'])
  globalThis.fetch = async () => new Response('Unavailable', { status: 503 })
  assert.equal((await livePage('stage')).status, 503)
})
test('native bid and brand form use the original POST route and fields', async (t) => {
  const original = globalThis.fetch
  t.after(() => {
    globalThis.fetch = original
  })
  const { forward } = load('app/live/proxy-api')
  const origin = 'https://www.caracteredz.com'
  for (const action of ['reserve', 'brandNote', 'proofSent']) {
    const form = new FormData()
    form.set('action', action)
    form.set('zone', '3')
    form.set('media', 'discard')
    form.set('name', 'Logo')
    form.set('comment', 'Bonjour')
    const body = new Response(form),
      buf = await body.arrayBuffer()
    const headers = {
      'content-type': body.headers.get('content-type'),
      'content-length': String(buf.byteLength),
      origin,
    }
    globalThis.fetch = async (url, opts) => {
      assert.equal(url.pathname, '/api/poses')
      const sent = await new Response(opts.body, { headers: opts.headers }).formData()
      assert.equal(sent.get('action'), action)
      assert.equal(sent.get('zone'), '3')
      assert.equal(sent.get('media'), null)
      if (action === 'reserve') assert.equal(sent.get('name'), 'Logo')
      if (action === 'brandNote') assert.equal(sent.get('comment'), 'Bonjour')
      return Response.json({ ok: true })
    }
    const req = new Request(origin + '/api/poses', { method: 'POST', body: buf, headers })
    assert.deepEqual(await (await forward(req, true)).json(), { ok: true })
  }
})
test('the admin screen and all write actions require an existing admin', async () => {
  const routes = load('app/api/admin/live/route', {
    '@/lib/api-auth': { requireAdmin: async () => new Response(null, { status: 401 }) },
    '@/lib/top9': core,
    '@/lib/top9-server': {},
  })
  for (const verb of ['GET', 'POST', 'PUT'])
    assert.equal((await routes[verb](new Request('https://example.com/api/admin/live'))).status, 401)
})
test('active video supports normal, range, suffix and invalid requests without exposing other media', async () => {
  const file = '12345678-1234-1234-abcd-123456789012.mp4'
  const route = load('app/api/top9/video/route', {
    '@/lib/top9': core,
    '@/lib/top9-server': {
      readConfig: async () => ({ enabled: true, ads: [{ video: file }] }),
      media: () => ({ download: async () => ({ data: new Blob(['abcdefghij']) }) }),
    },
  })
  const read = (range, name = file) =>
    route.GET(
      new Request('https://example.com/api/top9/video?file=' + name, { headers: range ? { range } : {} }),
    )
  assert.equal(await (await read()).text(), 'abcdefghij')
  const part = await read('bytes=1-3')
  assert.equal(part.status, 206)
  assert.equal(part.headers.get('content-range'), 'bytes 1-3/10')
  assert.equal(await part.text(), 'bcd')
  assert.equal(await (await read('bytes=-2')).text(), 'ij')
  assert.equal((await read('bytes=12-17')).status, 416)
  assert.equal((await read('', file.replace('1234', '0000'))).status, 404)
})
test('no early release of future campaigns or off-hour results', () => {
  const h = { at: at - 1800000, standings: [{ place: 1, name: 'Marque' }] }
  const model = core.publicBoard({ ...data, competition: { history: [h] } }, cfg, at - 61000)
  assert.equal(model.result, null)
  assert.equal(model.scheduled.length, 0)
  assert.equal(core.publicBoard(data, cfg, at - 30000).scheduled[0].id, ad.id)
})
test('settings and metrics stay isolated from bids, stale revisions and invalid origins are rejected', async (t) => {
  const env = {
    NEXT_PUBLIC_SUPABASE_URL: 'https://example.invalid',
    SUPABASE_SERVICE_ROLE_KEY: 'mock',
    UPSTASH_REDIS_REST_URL: 'https://example.invalid',
    UPSTASH_REDIS_REST_TOKEN: 'mock',
  }
  for (const [key, value] of Object.entries(env)) {
    const before = process.env[key]
    process.env[key] = value
    t.after(() => {
      if (before === undefined) delete process.env[key]
      else process.env[key] = before
    })
  }
  const files = new Map(),
    counts = {},
    seen = []
  const store = {
    list: async (dir) => ({
      data: [...files.keys()]
        .filter((k) => k.startsWith(dir + '/'))
        .sort()
        .reverse()
        .map((k) => ({ name: k.split('/')[1] })),
    }),
    download: async (k) => ({ data: files.get(k) }),
    upload: async (k, blob, opts) => {
      assert.equal(opts.upsert, false)
      files.set(k, new Blob([blob]))
      return {}
    },
  }
  const storage = { from: () => store, getBucket: async () => ({ data: { public: false } }) }
  const redis = {
    hgetall: async () => counts,
    incr: async () => 1,
    expire: async () => {},
    pipeline: () => ({
      hincrby: (key, field, n) => {
        seen.push(key)
        counts[field] = (counts[field] || 0) + n
      },
      expire: () => {},
      exec: async () => {},
    }),
  }
  const server = load('lib/top9-server', {
    './top9': core,
    './supabase': { supabaseAdmin: { storage } },
    '@upstash/redis': { Redis: { fromEnv: () => redis } },
    '../app/live/proxy-page': { upstream: 'https://feed.invalid' },
  })
  const original = globalThis.fetch
  t.after(() => {
    globalThis.fetch = original
  })
  globalThis.fetch = async (url, opts) => {
    assert.equal(url, 'https://feed.invalid/api/poses?edition=2')
    assert.equal(opts.method, undefined)
    return Response.json(data)
  }
  assert.equal((await server.readConfig()).revision, 0)
  assert.equal((await server.saveConfig(cfg)).revision, 1)
  assert.equal(await server.saveConfig(cfg), null)
  assert.equal(files.size, 1)
  const req = (origin = 'https://example.com') => {
    const body = JSON.stringify([
      { event: 'open', id: 'A' },
      { event: 'open', id: 'A' },
      { event: 'view', id: 'other' },
      { event: 'bad', id: 'A' },
    ])
    return new Request('https://example.com/api/top9', {
      method: 'POST',
      body,
      headers: { origin, 'content-type': 'application/json', 'content-length': String(body.length) },
    })
  }
  assert.equal((await server.record(req('https://other.test'))).status, 403)
  assert.equal((await server.record(req())).status, 204)
  assert.deepEqual(counts, { 'open/Marque': 1 })
  assert.equal(seen.length, 1)
  assert.deepEqual(await server.report(core.day(at)), [{ name: 'Marque', counts: { open: 1 } }])
})
test('a swapped editorial image keeps its own video, identity and exclusions', () => {
  const feed = {
    ...data,
    competition: { ...data.competition, editorial: [0, 1] },
    visuals: {
      0: { id: 'A', text: 'B', src: '/api/poses?image=display&zone=1&id=B' },
      1: { id: 'B', text: 'Marque', src: '/api/poses?image=display&zone=0&id=A' },
    },
    comments: [{ id: 'A', website: 'https://old.invalid' }],
  }
  const promo = { ...ad, type: 'spot', start: 0, url: '', video: '12345678-1234-1234-abcd-123456789012.mp4' }
  const pub = core.publicBoard(feed, { ...cfg, ads: [promo] }, at)
  assert.deepEqual(
    pub.brands.map((b) => b.id),
    ['B', 'A'],
  )
  assert.equal(pub.brands[0].video, '')
  assert.equal(pub.brands[1].video, promo.video)
  assert.equal(pub.brands[1].url, '')
  assert.equal(pub.brands[1].since, 0)
  assert.equal(pub.brands[1].leader, false)
})
