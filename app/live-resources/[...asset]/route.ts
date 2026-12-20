import { rewriteAssets, upstream } from '../../live/proxy-page'
const publicFiles:Record<string,string>={'display.ttf':'font/ttf','live-mannequin.webp':'image/webp','participer.svg':'image/svg+xml'}
export async function GET(_request:Request,{params}:{params:{asset:string[]}}) {
 const path=params.asset.join('/')
 const match=path.match(/^(?:chunks|css|assets|media)\/[A-Za-z0-9][A-Za-z0-9_.-]{0,150}\.(js|mjs|css|woff|woff2|ttf|png|jpe?g|webp|svg)$/)
 const file=path.startsWith('public/')?path.slice(7):''
 if(!match&&!Object.hasOwn(publicFiles,file))return new Response(null,{status:404})
 try {
  const r=await fetch(upstream+(match?'/_next/static/'+path:'/'+file),{cache:'force-cache',redirect:'manual',signal:AbortSignal.timeout(8000)})
  if(!r.ok)return new Response(null,{status:r.status>=500?503:404})
  const type=r.headers.get('content-type')||publicFiles[file]||''
  if(!/^(?:(?:application|text)\/(?:javascript|x-javascript|ecmascript|css)|font\/(?:ttf|woff2?)|image\/(?:png|jpeg|webp|svg\+xml)|application\/(?:octet-stream|font-woff|x-font-ttf))(?:;|$)/i.test(type))return new Response(null,{status:404})
  const headers={'content-type':type,'cache-control':match?'public, max-age=86400, immutable':'public, max-age=3600','x-content-type-options':'nosniff'}
  if(match&&['js','mjs','css'].includes(match[1]))return new Response(rewriteAssets(await r.text()),{headers})
  return new Response(r.body,{headers})
 }catch{return new Response(null,{status:503})}
}
