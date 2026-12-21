import { mediaName } from '@/lib/top9'
import { media, readConfig } from '@/lib/top9-server'

export const dynamic = 'force-dynamic'
export async function GET(req: Request) {
  const file = new URL(req.url).searchParams.get('file') || ''
  if (!mediaName.test(file)) return new Response(null, { status: 404 })
  try {
    const config = await readConfig()
    if (!config.enabled || !config.ads.some((ad) => ad.video === file))
      return new Response(null, { status: 404 })
    const { data } = await media().download('spots/' + file)
    if (!data || !data.size || data.size > 4000000) return new Response(null, { status: 404 })
    const headers = new Headers({
      'Content-Type': file.endsWith('.mp4') ? 'video/mp4' : 'video/webm',
      'Content-Length': String(data.size),
      'Cache-Control': 'private, max-age=60',
      'X-Content-Type-Options': 'nosniff',
      'Accept-Ranges': 'bytes',
    })
    const range = req.headers.get('range')
    if (!range) return new Response(data, { headers })
    const parts = /^bytes=(\d*)-(\d*)$/.exec(range)
    const start = parts?.[1] ? Number(parts[1]) : Math.max(0, data.size - Number(parts?.[2] || 0))
    const end = parts?.[1] && parts[2] ? Math.min(data.size - 1, Number(parts[2])) : data.size - 1
    if (!parts || start > end || start >= data.size)
      return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + data.size } })
    headers.set('Content-Range', 'bytes ' + start + '-' + end + '/' + data.size)
    headers.set('Content-Length', String(end - start + 1))
    return new Response(data.slice(start, end + 1), { status: 206, headers })
  } catch {
    return new Response(null, { status: 503 })
  }
}
