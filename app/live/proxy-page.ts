export const upstream = 'https://moka-a-louer.mokka266.chatgpt.site'
const mount = '/live-resources/'
const staticPath = /\/_next\/static\//g
const mediaPath = /(?:\/)(display\.ttf|live-mannequin\.webp|participer\.svg)\b/g
export function rewriteAssets(input: string) {
 return input.replace(staticPath,mount).replace(mediaPath,(whole,file,offset)=>input.slice(Math.max(0,offset-24),offset).endsWith('/live-resources/public')?whole:mount+'public/'+file)
}
export async function livePage(kind: 'market'|'stage'|'studio', classic = false) {
 const path=kind==='market'?'/':kind==='stage'?'/live':'/obs'
 const headers={'cache-control':'private, no-store','content-type':'text/html; charset=utf-8','x-content-type-options':'nosniff','referrer-policy':'strict-origin-when-cross-origin','x-robots-tag':'noindex'}
 try {
  const r=await fetch(upstream+path,{cache:'no-store',redirect:'manual',signal:AbortSignal.timeout(9000),headers:{Accept:'text/html'}})
  if(!r.ok||!r.headers.get('content-type')?.includes('text/html'))throw Error('Unexpected response')
  let html=await r.text()
  if(!html.includes('vinext.navigationRuntime'))throw Error('Unexpected page')
  html=rewriteAssets(html)
  // Leave the framework's route IDs alone; these are plain anchors, not app navigation.
  html=html.replaceAll('href="/live"','href="/live/direct"').replace(/(class="stream-bid"[^>]*href=")\/"/g,'$1/live"')
  const nav='<script>document.addEventListener("click",function(e){var a=e.target instanceof Element&&e.target.closest("a.stream-bid,a.view-plateau");if(!a||e.defaultPrevented)return;var to=a.classList.contains("stream-bid")?"/live":"/live/direct";a.setAttribute("href",to);},true);</script>'
  html=html.replace('</head>',nav+'</head>')
  // Optional, isolated UI. A failed download must never delay the engine or its forms.
  if (!classic && process.env.TOP9_DISABLED !== '1') {
   const assets = '<link rel="stylesheet" media="print" onload="this.media=\'all\'" href="/top9/live.css?v=1">' +
    '<script type="module" src="/top9/live.mjs?v=1" data-top9-page="'+kind+'"></script>'
   html=html.replace('</head>',assets+'</head>')
  }
  if(kind==='market'){
   const legacy='<aside style="text-align:center;padding:16px;color:#dbe7ff;background:#07132f;font:13px Arial">Tu as commencé une enchère sur l’ancienne adresse ? <a style="color:#fff" href="'+upstream+'/" rel="noreferrer">Retrouver cette session</a></aside>'
   html=html.replace('</body>',legacy+'</body>')
  }
  return new Response(html,{headers})
 }catch{
  return new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Caractère Agency</title><p>Connexion au live momentanément indisponible.</p><p><a href="'+upstream+path+'">Ouvrir la page de secours</a></p>',{status:503,headers})
 }
}
