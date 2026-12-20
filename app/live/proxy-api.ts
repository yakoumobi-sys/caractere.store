const bookingUpstream = 'https://moka-a-louer.mokka266.chatgpt.site'
const json = (data: unknown, status: number) => Response.json(data, { status, headers: { 'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff' } })
const customerCookie = /(?:^|;\s*)__Host-moka-live=([a-f0-9-]{36})(?:;|$)/
export async function forward(request: Request, native = false) {
  const url = new URL(request.url), method = request.method
  const upstream = new URL('/api/poses',bookingUpstream)
  if (url.searchParams.get('edition') === '2') upstream.searchParams.set('edition','2')
  const visitor = url.searchParams.get('visiteur')
  if (method === 'GET' && url.searchParams.get('etat') === '1' && upstream.searchParams.has('edition') && visitor && /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(visitor)) upstream.searchParams.set('visiteur', visitor)
  const headers = new Headers()
  const cookie = request.headers.get('cookie')?.match(customerCookie)?.[1]
  if (cookie) headers.set('Cookie','__Host-moka-live='+cookie)
  const image = url.searchParams.get('image'), zone = url.searchParams.get('zone'), id = url.searchParams.get('id')
  if (image) {
    if (method !== 'GET' || !['display',...(native?['clip']:[])].includes(image) || !zone || !/^[0-9]$/.test(zone) || !id || !/^[a-f0-9-]{36}$/.test(id)) return json({error:'Visuel indisponible.'},404)
    upstream.search = new URLSearchParams({image,zone,id}).toString()
  }
  let body: ArrayBuffer | undefined
  if (method === 'POST') {
    if((!native&&url.searchParams.get('reserve')!=='1') || request.headers.get('origin')!==url.origin || request.headers.get('sec-fetch-site')==='cross-site') return json({error:'Origine non autorisée.'},403)
    if(native&&request.headers.get('x-moka')==='screen') {
      headers.delete('Cookie'); headers.set('Origin',bookingUpstream); headers.set('x-moka','screen')
    } else {
    const length = Number(request.headers.get('content-length'))
    if(!Number.isSafeInteger(length)||length<=0||length>2100000) return json({error:'Fichier trop lourd (2 Mo maximum).'},413)
    if(!request.headers.get('content-type')?.startsWith('multipart/form-data;')) return json({error:'Formulaire non reconnu.'},415)
    let form
    try { form = await request.formData() } catch { return json({error:'Formulaire illisible.'},400) }
    const action=form.get('action')
    if(action!=='reserve'&&action!=='proofSent'&&action!=='join'&&action!=='leave'&&(!native||(action!=='proof'&&action!=='brandNote'))) return json({error:'Action indisponible.'},403)
    const safe = new FormData()
    safe.set('action',action)
    for(const k of (action==='reserve'?['zone','price','minutes','due','tariffRevision','name','email','phone','logo','text','website']:action==='proofSent'?['zone','id']:action==='proof'?['zone','id','proof']:action==='brandNote'?['zone','id','comment','website']:['zone'])) {
      const v=form.get(k); if(v!==null) safe.set(k,v)
    }
    const encoded = new Response(safe)
    body = await encoded.arrayBuffer()
    if(body.byteLength>2100000) return json({error:'Fichier trop lourd (2 Mo maximum).'},413)
    headers.set('Content-Type',encoded.headers.get('content-type')!)
    headers.set('Content-Length',String(body.byteLength))
    headers.set('Origin',bookingUpstream)
    }
  }
  try {
    const r=await fetch(upstream,{method,headers,body,cache:'no-store',redirect:'manual',signal:AbortSignal.timeout(6000)})
    const type=r.headers.get('content-type') || ''
    const out=new Headers({'cache-control':'private, no-store','vary':'Cookie','x-content-type-options':'nosniff'})
    if(image && r.ok && /^image\/(png|jpeg|webp)$/.test(type)) {
      out.set('Content-Type',type); out.set('Content-Security-Policy',"default-src 'none'; sandbox")
      return new Response(r.body,{status:r.status,headers:out})
    }
    if(!type.startsWith('application/json')||r.status>=500) return json({open:false,error:'Les réservations ne sont pas encore ouvertes.'},503)
    out.set('Content-Type','application/json; charset=utf-8')
    for(const value of r.headers.getSetCookie()) {
      const [pair,...attributes]=value.split(';').map(part=>part.trim())
      const issued=pair.match(/^__Host-moka-live=([a-f0-9-]{36})$/)?.[1]
      const flags=attributes.map(part=>part.toLowerCase())
      if(issued&&flags.length===5&&['path=/','secure','httponly','samesite=strict','max-age=604800'].every(flag=>flags.includes(flag))) {
        out.append('Set-Cookie','__Host-moka-live='+issued+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=604800')
      }
    }
    return new Response(r.body,{status:r.status,headers:out})
  }catch{return json({open:false,error:'Connexion aux réservations indisponible.'},503)}
}
