import { booked, SLOT, PERIOD, key, leaderChange, formatClock, resultAt, link } from './rules.mjs?v=1'
import { node, button, image, money, panels, celebrate } from './panels.mjs?v=1'

const mode = document.querySelector('script[data-top9-page]')?.dataset.top9Page
const studio = mode === 'studio'
const market = mode === 'market'
const q = (sel, root = document) => root.querySelector(sel)
const all = (sel, root = document) => Array.from(root.querySelectorAll(sel))
const quiet = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const house = {
  id: 'atelier',
  name: 'Caractère',
  offer: 'Tes tenues pro · simulation gratuite',
  url:
    'https://wa.me/213557440522?text=' +
    encodeURIComponent(
      'Salam, je viens du Top 9. Je souhaite une simulation gratuite de mes tenues professionnelles. [TOP9-ATELIER]',
    ),
}
const host = () => q(market ? '.battle-auction .pitch' : '.battle-studio .battle-vertical')
let state = null,
  synced = 0,
  fetching = false,
  stopped = false,
  ready = false
const clock = () => (state ? state.now + performance.now() - synced : Date.now())
const fresh = () => state && performance.now() - synced < 43000
const batch = []
let sendAt
function flush() {
  clearTimeout(sendAt)
  if (!batch.length) return
  const data = batch.splice(0, 24)
  fetch('/api/top9', {
    method: 'POST',
    credentials: 'omit',
    cache: 'no-store',
    keepalive: true,
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(data),
  }).catch(() => {})
}
function track(event, id, instant = false) {
  if (!id || studio || !state?.stats || (!instant && document.hidden)) return
  if (!batch.some((x) => x.event === event && x.id === id)) batch.push({ event, id })
  if (instant || batch.length >= 20) flush()
  else if (batch.length === 1) sendAt = setTimeout(flush, 1450)
}
const ui = panels(() => state, track, mode)
const rail = node('div', 'rail')
const banner = node('div', 'bill')
const deal = studio
  ? node('div', 'deal')
  : button('deal', '', () => {
      if (current && performance.now() - swipe > 350) ui.brand(current)
    })
const caption = node('div', 'caption'),
  teaser = node('div', 'teaser'),
  tick = node('span', 'tick')
const select = node('div', 'selectDeal')
const reach = node('span', 'reach')
const pitch = node('div', 'pitch')
const own = button('own', 'Voir ma marque ici', () => ui.offers())
const price = node('span', 'rate')
const artwork = node('span', 'art')
const copy = node('div', 'copy')
copy.append(caption, teaser)
deal.append(artwork, copy)
const next = button('next', '›', () => {
  move(1)
})
next.setAttribute('aria-label', 'Offre suivante')
const pause = button('pause', 'Ⅱ', () => {
  hold = !hold
  pause.textContent = hold ? '▶' : 'Ⅱ'
  pause.setAttribute('aria-label', hold ? 'Reprendre le défilement' : 'Suspendre le défilement')
})
pause.setAttribute('aria-label', 'Suspendre le défilement')
select.append(tick)
if (!studio) {
  const tools = node('div', 'controls')
  tools.append(pause, next)
  select.append(tools)
}
banner.append(deal, select)
pitch.append(reach, price)
if (!studio) pitch.append(own)
if (!market) rail.append(banner)
rail.append(pitch)
rail.setAttribute('aria-label', 'Offres et espace marques')
const rows = new Map(),
  seen = new Set()
let current = null,
  lastKey = '',
  hold = false,
  swipe = -9999,
  press = null,
  offset = 0,
  paused = null
let lastLeader = null,
  effect = null,
  lastPeriod = 0,
  pendingPodium = 0,
  stopEffect = () => {}
let activeSlot = '',
  countedBanner = '',
  modeBefore = null,
  shownTo = null
const obs =
  typeof IntersectionObserver === 'undefined'
    ? null
    : new IntersectionObserver(
        (list) => {
          for (const e of list) {
            const info = rows.get(e.target)
            if (!info) continue
            info.visible = e.isIntersecting && e.intersectionRatio >= 0.5
            if (!info.visible) info.appeared = 0
          }
        },
        { threshold: [0, 0.5] },
      )
let adVisible = false,
  visibleSince = 0
const bannerObserver =
  typeof IntersectionObserver === 'undefined'
    ? null
    : new IntersectionObserver(
        (list) => {
          adVisible = list[0].intersectionRatio >= 0.5
          if (!adVisible) visibleSince = 0
        },
        { threshold: [0, 0.5] },
      )

function mount() {
  const page = host()
  if (!page || !q(market ? '.leader-offer' : '.battle-board', page)) return false
  if (!rail.isConnected) {
    if (!q('link[href^="/top9/live.css"]')?.sheet || typeof HTMLDialogElement === 'undefined') return false
    if (market) page.append(rail)
    else q('.battle-board', page).after(rail)
    rail.classList.toggle('ct9-studio', studio)
    rail.classList.toggle('ct9-market', market)
    if (!market && !studio) bannerObserver?.observe(banner)
  }
  return true
}
function readTile(tile) {
  const img = q('.sponsor-art img', tile)
  const label = tile.getAttribute('aria-label') || ''
  const name = (img?.alt || label.split(' · ')[1] || '').trim()
  if (!name || /^(ta marque ici|visuel masqué|connexion…)/i.test(name)) return null
  const raw = img?.getAttribute('src') || ''
  let id = ''
  if (raw.startsWith('/api/poses?')) id = new URL(raw, location.origin).searchParams.get('id') || ''
  const matches = (state?.brands || []).filter((b) => key(b.name) === key(name))
  const record = matches.find((b) => id && id === b.id) || (matches.length === 1 && !id ? matches[0] : null)
  const official = q('.editorial-star', tile)
  const rank = Number(tile.className.match(/\brank-(\d)\b/)?.[1])
  const podium = all('.podium-row').find((el) => key(q('b', el)?.textContent) === key(name))
  const url =
    link(record?.url) || link(q('a[href]', tile)?.href) || link(podium && q('a[href]', podium)?.href)
  const logo = /^data:image\/(png|webp|jpeg);base64,/.test(raw) || raw.startsWith('/api/poses?') ? raw : ''
  return {
    ...record,
    id: record?.id || '',
    rank,
    name,
    logo,
    url,
    confirmed: !!record,
    leader: !!record?.leader && !official,
  }
}
function surface() {
  const grid = q('.battle-board .mosaic-screen .mosaic-grid')
  if (!grid) return null
  const live = new Set(all('.mosaic-tile.filled', grid))
  for (const [tile, info] of rows) {
    if (live.has(tile)) continue
    info.clear()
    rows.delete(tile)
    obs?.unobserve(tile)
  }
  for (const tile of live) {
    const data = readTile(tile)
    const prev = rows.get(tile)
    if (
      prev?.data.id === data?.id &&
      prev &&
      data &&
      prev.data.name === data.name &&
      prev.data.rank === data.rank
    ) {
      prev.data = data
      continue
    }
    if (prev) {
      prev.clear()
      rows.delete(tile)
      obs?.unobserve(tile)
    }
    if (!data) continue
    const open = (e) => {
      if (!ready || stopped || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      if (e.type === 'keydown' && !['Enter', ' '].includes(e.key)) return
      const actual = readTile(tile)
      if (!actual) return
      e.preventDefault()
      e.stopPropagation()
      ui.brand(actual)
    }
    const oldRole = tile.getAttribute('role'),
      oldTab = tile.getAttribute('tabindex')
    const clear = () => {
      if (studio) return
      tile.removeEventListener('click', open, true)
      tile.removeEventListener('keydown', open, true)
      tile.removeAttribute('data-ct9')
      if (oldRole === null) tile.removeAttribute('role')
      else tile.setAttribute('role', oldRole)
      if (oldTab === null) tile.removeAttribute('tabindex')
      else tile.setAttribute('tabindex', oldTab)
    }
    rows.set(tile, { data, clear, visible: false, appeared: 0 })
    if (!studio) {
      tile.dataset.ct9 = 'spot'
      if (!q('a,button', tile)) {
        tile.setAttribute('role', 'button')
        tile.tabIndex = 0
      }
      tile.addEventListener('click', open, true)
      tile.addEventListener('keydown', open, true)
      obs?.observe(tile)
    }
  }
  return grid
}
function move(amount) {
  if (paused) return
  offset += amount
  const available = pool()
  const i = available.findIndex((x) => x.id === current?.id && x.name === current?.name)
  if (available.length) drawBanner(available[(i + amount + available.length) % available.length])
}
deal.addEventListener(
  'touchstart',
  (e) => {
    press = e.touches[0]
  },
  { passive: true },
)
deal.addEventListener(
  'touchend',
  (e) => {
    if (!press) return
    const dx = e.changedTouches[0].clientX - press.clientX
    if (Math.abs(dx) > 32 && Math.abs(dx) > Math.abs(e.changedTouches[0].clientY - press.clientY)) {
      swipe = performance.now()
      move(dx < 0 ? 1 : -1)
    }
    press = null
  },
  { passive: true },
)

function drawBanner(ad) {
  current = ad
  const stamp = [ad.id, ad.name, ad.offer, ad.rank].join('|')
  if (lastKey === stamp) return
  visibleSince = 0
  lastKey = stamp
  artwork.replaceChildren(ad.logo ? image(ad.logo, ad.name) : node('b', 'initial', Array.from(ad.name)[0]))
  caption.textContent =
    (ad.type === 'premium' ? 'Exclusivité · ' : ad.type === 'pack' ? 'Sponsor · ' : '') + ad.name
  teaser.textContent = ad.offer || (ad.rank ? 'Découvrir la marque n° ' + ad.rank : 'Voir le spot')
  if (!quiet() && copy.animate)
    copy.animate(
      [
        { transform: 'translateX(36%)', opacity: 0.15 },
        { transform: 'translateX(0)', opacity: 1 },
      ],
      { duration: 450, easing: 'cubic-bezier(.22,1,.36,1)' },
    )
}

function pool() {
  return [house, ...Array.from(rows.values(), (v) => v.data).filter((r) => r.confirmed)]
}
function eventBox(grid) {
  stopEffect()
  const wrap = node('div', 'event')
  wrap.setAttribute('role', 'status')
  if (getComputedStyle(grid).position === 'static') grid.classList.add('ct9-anchor')
  grid.append(wrap)
  effect = wrap
  const done = () => {
    wrap.remove()
    if (effect === wrap) {
      effect = null
      grid.classList.remove('ct9-anchor')
    }
  }
  stopEffect = done
  return { wrap, done }
}
function award(grid, person, time) {
  const { wrap, done } = eventBox(grid)
  const stop = celebrate(wrap, person, time, done)
  stopEffect = stop
  // Keep the other booked logos visible throughout the 15 second takeover.
  const ribbon = node('div', 'ribbon')
  Array.from(rows.values())
    .map((v) => v.data)
    .filter((d) => d.rank !== 1)
    .sort((a, b) => a.rank - b.rank)
    .forEach((d) => ribbon.append(d.logo ? image(d.logo, d.name) : node('span', 'mini', d.name)))
  wrap.append(ribbon)
  if (!studio) wrap.append(button('skip', 'Passer', stop))
}

function flash(grid, title, items, duration, ad) {
  const { wrap, done } = eventBox(grid)
  wrap.classList.add('ct9-flash')
  const panel = node('div', 'reveal')
  panel.append(node('b', 'badge', title))
  if (ad?.logo) panel.append(image(ad.logo, ad.name))
  for (const s of items) panel.append(node('strong', 'revealText', s))
  if (!studio && ad)
    panel.append(
      button('own', 'Découvrir', () => {
        stopEffect()
        ui.brand(ad)
      }),
    )
  if (!studio) panel.append(button('skip', 'Fermer', done))
  wrap.append(panel)
  const timer = setTimeout(done, duration)
  stopEffect = () => {
    clearTimeout(timer)
    done()
  }
}
function refreshEvents(grid, now) {
  const lead = Array.from(rows.values()).find((r) => r.data.rank === 1)?.data
  const active = fresh() && state?.active
  if (!active || !lead || !lead.leader || lead.since + 600000 <= now || lead.since > now) {
    if (shownTo) {
      grid.classList.remove('ct9-reign')
      grid.style.removeProperty('--ct9-accent')
      shownTo = null
    }
  } else if (shownTo !== lead.id) {
    grid.classList.add('ct9-reign')
    shownTo = lead.id
    let tint = '#ffd338'
    try {
      const img = q('.rank-1 .sponsor-art img', grid)
      if (!img?.complete) throw Error()
      const cvs = document.createElement('canvas')
      cvs.width = cvs.height = 12
      const ctx = cvs.getContext('2d')
      ctx.drawImage(img, 0, 0, 12, 12)
      const data = ctx.getImageData(0, 0, 12, 12).data
      let best = 50
      for (let j = 0; j < data.length; j += 4) {
        const rgb = data.slice(j, j + 3),
          sat = Math.max(...rgb) - Math.min(...rgb)
        if (data[j + 3] > 200 && sat > best) {
          best = sat
          tint = 'rgb(' + rgb.join(',') + ')'
        }
      }
    } catch {}
    grid.style.setProperty('--ct9-accent', tint)
  }
  if (!active || !lead || document.hidden || ui.isOpen() || q('dialog[open]')) {
    if (effect) stopEffect()
    // Follow a change silently while a video or preview is open. Closing it must not replay a win.
    lastLeader = active && !document.hidden && lead?.confirmed ? lead : null
    lastPeriod = 0
    return
  }
  if (lastLeader && effect && (lead.id !== lastLeader.id || (lastLeader.leader && !lead.leader))) stopEffect()
  if (leaderChange(lastLeader, lead, now)) {
    award(grid, lead, SLOT)
  }
  if (lead.confirmed) lastLeader = lead
  const at = Math.floor(now / PERIOD) * PERIOD
  if (lastPeriod && at > lastPeriod && now - at < 12000) {
    if ((at + 3600000) % 86400000 === 79200000) pendingPodium = at
    else if (!effect && current) {
      const poolNow = pool()
      const feature = paused || poolNow[Math.floor(at / PERIOD) % poolNow.length]
      flash(
        grid,
        'Le rendez-vous du live',
        [feature.name, feature.offer || 'À découvrir dans le Top 9'],
        7500,
        feature,
      )
    }
  }
  lastPeriod = at
  if (pendingPodium && now - pendingPodium > 90000) pendingPodium = 0
  if (pendingPodium && state.result?.at === pendingPodium && !effect) {
    const official = resultAt(state.result, pendingPodium)
    pendingPodium = 0
    if (official.length)
      flash(
        grid,
        'Podium officiel · 22 h',
        official.map((p) => 'N° ' + p.place + '  ' + p.name),
        12000,
      )
  }
}

function count(now) {
  if (studio || !state?.stats) return
  const canSee = !document.hidden && !ui.isOpen()
  rows.forEach((info) => {
    const id = info.data.id
    if (!id || seen.has(id)) return
    if (!canSee || !info.visible || effect) {
      info.appeared = 0
      return
    }
    if (!info.appeared) info.appeared = now
    if (now - info.appeared >= 1000) {
      track('view', id)
      seen.add(id)
    }
  })
  if (!canSee || !adVisible || !current) {
    visibleSince = 0
    return
  }
  if (!visibleSince) visibleSince = now
  if (now - visibleSince >= 1000 && countedBanner !== lastKey) {
    countedBanner = lastKey
    track('banner', current.id)
  }
}
function update() {
  if (!ready || stopped || !mount()) return
  const now = clock()
  const set = (el, text) => {
    if (el.textContent !== text) el.textContent = text
  }
  set(
    reach,
    fresh() && state.visitors != null
      ? state.visitors.toLocaleString('fr-FR') + ' visiteurs du site'
      : 'Espace marques',
  )
  set(price, fresh() && state.entry != null ? 'Enchères dès ' + money(state.entry) : '')
  if (market) return
  const grid = surface()
  if (!grid) return
  const phase = Math.floor(now / SLOT)
  const reserved = fresh() && state.active && booked(state.scheduled, now)
  const list = pool()
  paused = reserved
  const pinned = !!reserved
  if (pinned !== modeBefore) {
    next.hidden = pause.hidden = pinned
    modeBefore = pinned
  }
  if (pinned) drawBanner(reserved)
  else if (!current || (activeSlot !== phase && !hold) || !list.some((a) => a.id === current?.id)) {
    drawBanner(list[(phase + (offset % list.length) + list.length) % list.length])
  } else {
    drawBanner(list.find((a) => a.id === current.id) || house)
  }
  activeSlot = phase
  const edge = (Math.floor(now / PERIOD) + 1) * PERIOD
  if (pinned)
    set(tick, formatClock((reserved.type === 'premium' ? reserved.start + 600000 : (phase + 1) * SLOT) - now))
  else
    set(tick, ((edge + 3600000) % 86400000 === 79200000 ? '22 h · ' : 'Flash · ') + formatClock(edge - now))
  refreshEvents(grid, now)
  count(now)
}
function stop() {
  stopped = true
  ready = false
  stopEffect()
  ui.close()
  rail.remove()
  obs?.disconnect()
  bannerObserver?.disconnect()
  rows.forEach((item) => item.clear())
  rows.clear()
  all('.ct9-reign').forEach((g) => {
    g.classList.remove('ct9-reign')
    g.style.removeProperty('--ct9-accent')
  })
  clearInterval(interval)
  clearInterval(poll)
  document.removeEventListener('click', bidClick, true)
}
function bidClick(e) {
  if (!studio && e.target?.closest?.('.stream-bid,.viewer-demo,.bet button,.ct9-plan a[href="/live"]'))
    track('bid', 'agency', true)
}
function safeUpdate() {
  try {
    update()
  } catch {
    stop()
  }
}
async function refresh() {
  if (fetching || stopped || document.hidden) return
  fetching = true
  try {
    const r = await fetch('/api/top9', { credentials: 'omit', signal: AbortSignal.timeout(7500) })
    if (!r.ok) return
    const value = await r.json()
    if (value.enabled === false) {
      stop()
      return
    }
    if (!Number.isFinite(value.now) || !Array.isArray(value.brands) || !Array.isArray(value.scheduled)) return
    state = value
    synced = performance.now()
    state.now += Math.min(10000, (Number(r.headers.get('age')) || 0) * 1000)
    ready = true
    safeUpdate()
  } catch {
  } finally {
    fetching = false
  }
}
const interval = setInterval(safeUpdate, 1000)
const poll = setInterval(refresh, market ? 20000 : 9000)
document.addEventListener('click', bidClick, true)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    flush()
    lastLeader = null
    lastPeriod = 0
    stopEffect()
  } else refresh()
})
window.addEventListener('pagehide', flush)
function start() {
  if (!['stage', 'market', 'studio'].includes(mode)) return stop()
  refresh()
}
if (document.readyState === 'complete') start()
else window.addEventListener('load', start, { once: true })
