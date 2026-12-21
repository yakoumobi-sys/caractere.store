/** Public display model. The auction API remains the sole authority for ranks and prices. */
export const SECOND = 1000,
  MINUTE = 60 * SECOND,
  HALF_HOUR = 30 * MINUTE,
  SLOT = 15 * SECOND
export const events = ['view', 'banner', 'open', 'play', 'complete', 'click', 'preview', 'bid'] as const
export type Metric = (typeof events)[number]
export type Ad = {
  id: string
  name: string
  type: 'spot' | 'pack' | 'premium'
  offer: string
  url: string
  video: string
  start: number
}
export type Config = { revision: number; enabled: boolean; price: number | null; ads: Ad[] }
export const defaults: Config = { revision: 0, enabled: true, price: null, ads: [] }
export const mediaName = /^[a-f0-9-]{36}\.(mp4|webm)$/
export const goodId = /^[a-zA-Z0-9_-]{1,90}$/
export const brandKey = (name: string) => name.normalize('NFKC').toLowerCase().trim().replace(/\s+/g, ' ')
export const clean = (s: unknown, size = 80) =>
  typeof s === 'string'
    ? s
        .replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, '')
        .trim()
        .slice(0, size)
    : ''
export function day(time: number) {
  return new Date(time + 3600000).toISOString().slice(0, 10) // Alger UTC+1
}

export function website(value: unknown) {
  if (typeof value !== 'string' || value.length > 500) return ''
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : ''
  } catch {
    return ''
  }
}
export function windows(ad: Ad): number[][] {
  if (ad.type === 'spot') return []
  if (ad.type === 'premium') return [[ad.start, ad.start + 10 * MINUTE]]
  return [0, 10, 20].map((n) => [ad.start + n * MINUTE, ad.start + n * MINUTE + SLOT])
}
export function configFrom(value: unknown): Config {
  const input = value as Config
  if (
    !input ||
    !Array.isArray(input.ads) ||
    input.ads.length > 80 ||
    typeof input.enabled !== 'boolean' ||
    !Number.isSafeInteger(input.revision) ||
    input.revision < 0 ||
    (input.price !== null &&
      (!Number.isSafeInteger(input.price) || input.price < 1 || input.price > 100000000))
  )
    throw Error('Vérifie le tarif et le nombre de campagnes.')
  const ids = new Set<string>(),
    blocks: number[][] = []
  const ads = input.ads.map((a) => {
    if (
      !a ||
      typeof a.id !== 'string' ||
      !goodId.test(a.id) ||
      ids.has(a.id) ||
      !['spot', 'pack', 'premium'].includes(a.type) ||
      !clean(a.name) ||
      !clean(a.offer, 120) ||
      typeof a.video !== 'string' ||
      (a.video && !mediaName.test(a.video)) ||
      typeof a.url !== 'string' ||
      (a.url && !website(a.url)) ||
      (a.type !== 'spot' &&
        (!Number.isSafeInteger(a.start) || a.start < 1 || a.start > 4102444800000 || a.start % SLOT))
    )
      throw Error('Vérifie les noms, les liens HTTPS et les créneaux des campagnes.')
    ids.add(a.id)
    for (const [start, end] of windows(a)) {
      if (blocks.some(([s, e]) => s < end && start < e))
        throw Error('Deux passages se chevauchent. Décale le créneau.')
      blocks.push([start, end])
    }
    return {
      id: a.id,
      type: a.type,
      name: clean(a.name),
      offer: clean(a.offer, 120),
      url: website(a.url),
      video: a.video,
      start: a.type === 'spot' ? 0 : a.start,
    }
  })
  return { revision: input.revision, enabled: input.enabled, price: input.price, ads }
}

type Standing = { place: number; name: string }
type Visual = { id: string; text: string; website?: string; src?: string }
export type Feed = {
  now: number
  mode: string
  open: boolean
  finish?: number
  end?: number
  visitors?: number
  spots?: { price: number; blocked?: boolean }[]
  visuals?: Record<string, Visual>
  recent?: { id: string; time: number; brand?: string }[]
  comments?: { id: string; comment?: string; website?: string }[]
  competition?: {
    editorial?: number[]
    current?: Standing[]
    next?: number
    history?: { at: number; standings: Standing[] }[]
  }
}
const standings = (rows?: Standing[]) =>
  Array.isArray(rows)
    ? rows
        .filter((s) => s && Number.isInteger(s.place) && s.place >= 1 && s.place <= 9 && clean(s.name))
        .map((s) => ({ place: s.place, name: clean(s.name) }))
    : []

export function publicBoard(feed: Feed, config: Config, now: number) {
  const prices = Array.isArray(feed?.spots)
    ? feed.spots
        .slice(0, 9)
        .filter((s) => s && !s.blocked && Number.isSafeInteger(s.price) && s.price >= 0)
        .map((s) => s.price)
    : []
  const active =
    feed?.open === true && feed.mode !== 'paused' && !feed.finish && (!feed.end || feed.end > now)
  const places = standings(feed?.competition?.current)
  const latest = feed?.competition?.history
    ?.filter(
      (h) => Number.isSafeInteger(h?.at) && h.at <= now && (h.at + 3600000) % 86400000 === 22 * 3600000,
    )
    .sort((a, b) => b.at - a.at)[0]
  // A spot follows its accepted visual ID, including after a move. Never bind a paid creative to the next bidder.
  const brands = Object.entries(feed?.visuals || {}).flatMap(([zone, item]) => {
    const name = clean(item?.text)
    if (!/^[0-8]$/.test(zone) || !name || name === 'Visuel masqué' || !item?.id || !goodId.test(item.id))
      return []
    // Curated logos can be swapped independently of their original auction slots.
    // Match the identifier in the actual display image. Never inherit an old bidder's link.
    const editorial = feed.competition?.editorial?.includes(Number(zone)) === true
    const sourceId =
      typeof item.src === 'string' && item.src.startsWith('/api/poses?') && item.src.length < 1024
        ? new URL(item.src, 'https://www.caracteredz.com').searchParams.get('id')
        : null
    const id = sourceId && goodId.test(sourceId) ? sourceId : item.id
    const campaign = config.ads.find(
      (a) => a.type === 'spot' && a.id === id && brandKey(a.name) === brandKey(name),
    )
    const row =
      !editorial && Array.isArray(feed.recent)
        ? feed.recent.find((r) => r?.id === id && (!r.brand || brandKey(clean(r.brand)) === brandKey(name)))
        : null
    const note = !editorial && Array.isArray(feed.comments) ? feed.comments.find((c) => c?.id === id) : null
    return [
      {
        id,
        name,
        offer: campaign?.offer || clean(note?.comment, 120),
        url: campaign?.url || website(note?.website) || (!editorial && website(item.website)) || '',
        video: campaign?.video || '',
        since: Number.isSafeInteger(row?.time) ? row!.time : 0,
        leader: !editorial && places.some((p) => p.place === 1 && brandKey(p.name) === brandKey(name)),
      },
    ]
  })
  const scheduled = config.ads.filter(
    (a) => a.type !== 'spot' && a.start <= now + 45000 && windows(a).some(([, end]) => end > now),
  )
  return {
    enabled: config.enabled,
    now,
    active,
    price: config.price,
    entry: active && prices.length ? Math.min(...prices) : null,
    visitors: Number.isSafeInteger(feed?.visitors) && feed.visitors! >= 0 ? feed.visitors : null,
    brands,
    scheduled,
    result: latest ? { at: latest.at, standings: standings(latest.standings) } : null,
  }
}
