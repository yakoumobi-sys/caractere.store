import { Redis } from '@upstash/redis'
import { createHash } from 'node:crypto'
import { supabaseAdmin } from './supabase'
import { upstream } from '../app/live/proxy-page'
import {
  configFrom,
  defaults,
  publicBoard,
  day,
  events,
  windows,
  type Config,
  type Feed,
  type Metric,
} from './top9'

const prefix = process.env.VERCEL_ENV === 'preview' ? 'preview' : 'live'
const bucket = 'caractere-top9-' + prefix
const storage = supabaseAdmin.storage
export const media = () => storage.from(bucket)
const hasStorage = !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY)
const redis =
  process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN ? Redis.fromEnv() : null
export const statsAvailable = !!redis
const base = 'ct9:' + prefix + ':'
export const reply = (data: unknown, status = 200) =>
  Response.json(data, {
    status,
    headers: { 'cache-control': 'private, no-store', 'x-content-type-options': 'nosniff' },
  })

export async function ensureBucket() {
  if (!hasStorage) throw Error('Stockage indisponible')
  const existing = await storage.getBucket(bucket)
  if (existing.data && !existing.data.public) return
  if (existing.data) throw Error('Espace privé requis')
  const result = await storage.createBucket(bucket, {
    public: false,
    fileSizeLimit: 4_000_000,
    allowedMimeTypes: ['video/mp4', 'video/webm', 'application/json'],
  })
  if (result.error) throw result.error
}

let recent: { expires: number; value: Config } | undefined
export async function readConfig(fresh = false): Promise<Config> {
  if (!fresh && recent && recent.expires > Date.now()) return recent.value
  if (!hasStorage) return defaults
  const { data, error } = await media().list('settings', {
    limit: 1,
    sortBy: { column: 'name', order: 'desc' },
  })
  if (error && !/not found|does not exist/i.test(error.message)) throw error
  let value = defaults
  if (data?.[0]) {
    const file = await media().download('settings/' + data[0].name)
    if (!file.data) throw Error('Configuration indisponible')
    value = configFrom(JSON.parse(await file.data.text()))
  }
  recent = { expires: Date.now() + 12000, value }
  return value
}
export async function saveConfig(value: Config) {
  await ensureBucket()
  const before = await readConfig(true)
  if (before.revision !== value.revision) return null
  // Immutable numbered files also prevent two concurrent edits from overwriting each other.
  const next = { ...value, revision: before.revision + 1 }
  const name = 'settings/' + String(next.revision).padStart(12, '0') + '.json'
  const r = await media().upload(name, Buffer.from(JSON.stringify(next)), {
    upsert: false,
    contentType: 'application/json',
    cacheControl: '0',
  })
  if (r.error) {
    if (/exists|duplicate/i.test(r.error.message)) return null
    throw r.error
  }
  recent = { expires: Date.now() + 12000, value: next }
  return next
}

let pending: Promise<Feed> | undefined
let saved: { ts: number; feed: Feed } | undefined
async function snapshot() {
  if (saved && Date.now() - saved.ts < 2500) return saved.feed
  if (!pending)
    pending = (async () => {
      // Public read only. Never relay cookies, visitor IDs, order data or payment details.
      const res = await fetch(upstream + '/api/poses?edition=2', {
        cache: 'no-store',
        redirect: 'error',
        signal: AbortSignal.timeout(4500),
      })
      if (!res.ok) throw Error('Classement indisponible')
      const feed: Feed = await res.json()
      if (!Number.isSafeInteger(feed.now) || !feed.visuals || !feed.competition)
        throw Error('Édition indisponible')
      saved = { ts: Date.now(), feed }
      return feed
    })().finally(() => {
      pending = undefined
    })
  return pending
}
export async function board() {
  const [feed, config] = await Promise.all([snapshot(), readConfig().catch(() => null)])
  const now = feed.now + Math.max(0, Date.now() - (saved?.ts || Date.now()))
  return { ...publicBoard(feed, config || defaults, now), stats: statsAvailable, configured: config !== null }
}

export type Counts = Partial<Record<Metric, number>>
export type Report = { name: string; counts: Counts }
export async function report(date: string) {
  if (!redis) return []
  const totals = (await redis.hgetall<Record<string, number>>(base + 'day:' + date)) || {}
  const rows = new Map<string, Report>()
  for (const [field, value] of Object.entries(totals)) {
    const [key, ...rest] = field.split('/')
    if (!events.includes(key as Metric)) continue
    const name = rest.join('/')
    const row: Report = rows.get(name) || { name, counts: {} }
    row.counts[key as Metric] = Number(value)
    rows.set(name, row)
  }
  return Array.from(rows.values())
}

export async function record(req: Request) {
  if (!redis) return new Response(null, { status: 204 })
  const url = new URL(req.url)
  if (
    req.headers.get('origin') !== url.origin ||
    req.headers.get('sec-fetch-site') === 'cross-site' ||
    !req.headers.get('content-type')?.startsWith('application/json')
  )
    return reply({ error: 'Origine invalide' }, 403)
  const length = Number(req.headers.get('content-length'))
  if (!length || length > 6000) return reply({ error: 'Taille invalide' }, 413)
  const body = await req.json().catch(() => null)
  if (!Array.isArray(body) || body.length < 1 || body.length > 24)
    return reply({ error: 'Lot invalide' }, 400)
  const ip = (
    req.headers.get('x-vercel-forwarded-for') ||
    req.headers.get('x-forwarded-for') ||
    'local'
  ).split(',')[0]
  const minute = Math.floor(Date.now() / 60000)
  const quota =
    base +
    'quota:' +
    createHash('sha256')
      .update(minute + '|' + ip)
      .digest('hex')
  const count = await redis.incr(quota)
  if (count === 1) await redis.expire(quota, 120)
  if (count > 60) return reply({ error: 'Trop de requêtes' }, 429)
  const data = await board()
  if (!data.enabled) return new Response(null, { status: 204 })
  const names = new Map(data.brands.map((b) => [b.id, b.name]))
  for (const a of data.scheduled)
    if (windows(a).some(([s, e]) => data.now >= s && data.now < e + 60000)) names.set(a.id, a.name)
  names.set('atelier', 'Caractère · Atelier')
  names.set('agency', 'Top 9 · Espace marques')
  const fields = new Set<string>()
  for (const row of body) {
    if (!row || !events.includes(row.event)) continue
    const name = ['bid', 'preview'].includes(row.event) ? 'Top 9 · Espace marques' : names.get(row.id)
    if (name) fields.add(row.event + '/' + name)
  }
  if (!fields.size) return new Response(null, { status: 204 })
  const key = base + 'day:' + day(data.now),
    batch = redis.pipeline()
  fields.forEach((f) => batch.hincrby(key, f, 1))
  batch.expire(key, 60 * 60 * 24 * 35)
  await batch.exec()
  return new Response(null, { status: 204 })
}
