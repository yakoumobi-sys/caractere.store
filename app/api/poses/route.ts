import { forward } from '../../live/proxy-api'
export const dynamic = 'force-dynamic'
export function GET(request: Request) { return forward(request,true) }
export function POST(request: Request) { return forward(request,true) }
