import { board, record, reply } from '@/lib/top9-server'

export const dynamic = 'force-dynamic'
export async function GET() {
  try {
    const state = await board()
    return Response.json(state.enabled ? state : { enabled: false }, {
      headers: {
        'Cache-Control': 'public, max-age=0, s-maxage=2, must-revalidate',
        'X-Content-Type-Options': 'nosniff',
      },
    })
  } catch {
    return reply({ error: 'Classement momentanément indisponible.' }, 503)
  }
}
export async function POST(req: Request) {
  try {
    return await record(req)
  } catch {
    return reply({ error: 'Mesure indisponible.' }, 503)
  }
}
