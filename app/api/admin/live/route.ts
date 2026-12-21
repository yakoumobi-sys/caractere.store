import { randomUUID } from 'node:crypto'
import { requireAdmin } from '@/lib/api-auth'
import { configFrom, day } from '@/lib/top9'
import {
  board,
  readConfig,
  report,
  ensureBucket,
  media,
  reply,
  saveConfig,
  statsAvailable,
} from '@/lib/top9-server'

export const dynamic = 'force-dynamic'
const failure = () => reply({ error: 'Régie indisponible. Vérifie le stockage Supabase.' }, 503)

export async function GET(req: Request) {
  const denied = await requireAdmin(req)
  if (denied) return denied
  const date = new URL(req.url).searchParams.get('date') || day(Date.now())
  if (!/^\d{4}-\d\d-\d\d$/.test(date)) return reply({ error: 'Date invalide.' }, 400)
  try {
    const [config, live, rows] = await Promise.all([
      readConfig(true),
      board().catch(() => null),
      report(date).catch(() => null),
    ])
    return reply({ config, live, rows, date, stats: statsAvailable && rows !== null })
  } catch {
    return failure()
  }
}

export async function PUT(req: Request) {
  const denied = await requireAdmin(req)
  if (denied) return denied
  const size = Number(req.headers.get('content-length'))
  if (!size || size > 120000) return reply({ error: 'Configuration trop volumineuse.' }, 413)
  let next
  try {
    next = configFrom(await req.json())
  } catch (err) {
    return reply({ error: err instanceof Error ? err.message : 'Format invalide.' }, 400)
  }
  try {
    const config = await saveConfig(next)
    return config
      ? reply({ config })
      : reply({ error: 'Cette configuration a changé. Recharge la page avant de modifier la régie.' }, 409)
  } catch {
    return failure()
  }
}

export async function POST(req: Request) {
  const denied = await requireAdmin(req)
  if (denied) return denied
  const size = Number(req.headers.get('content-length'))
  if (!size || size > 4050000) return reply({ error: 'Vidéo de 4 Mo maximum.' }, 413)
  try {
    const file = (await req.formData()).get('video')
    if (!file || typeof file === 'string' || file.size < 16 || file.size > 4000000)
      return reply({ error: 'Vidéo MP4 ou WebM de 4 Mo maximum.' }, 400)
    const bytes = Buffer.from(await file.arrayBuffer())
    const ext =
      file.type === 'video/mp4' && bytes.toString('ascii', 4, 8) === 'ftyp'
        ? 'mp4'
        : file.type === 'video/webm' && bytes.readUInt32BE(0) === 0x1a45dfa3
          ? 'webm'
          : ''
    if (!ext) return reply({ error: 'Vidéo MP4 ou WebM requise.' }, 415)
    await ensureBucket()
    const video = randomUUID() + '.' + ext
    const { error } = await media().upload('spots/' + video, bytes, { upsert: false, contentType: file.type })
    if (error) throw error
    return reply({ video })
  } catch {
    return failure()
  }
}
