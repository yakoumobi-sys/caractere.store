import { positions, mannequinImage, sponsorCSS, sponsorArt, paintScript } from './artwork'
import { auctionCSS } from './styles'
import { bookingScript } from './auction'
import { liveMomentCSS, liveMomentMarkup } from './live-moment'

import { forward } from './proxy-api'
import { livePage } from './proxy-page'

export async function POST(request: Request) { return forward(request) }

export async function GET(request: Request) {
  const url = new URL(request.url)
  if (url.searchParams.has('etat') || url.searchParams.has('image')) return forward(request)
  if (url.searchParams.get('ancien') !== '1') return livePage('market', url.searchParams.get('classique') === '1')
  const marks = positions.map(([id,name,x,y,w,h,width]) => {
    const scale = id === 1 ? 1.65 : id >= 6 ? 1.3 : id >= 4 ? 1.22 : 1
    return `<button class="spot" data-zone="${id-1}" data-name="${name}" data-dim="${w} × ${h} cm" style="left:${x}%;top:${id===1 ? 4.6 : y}%;width:${width*scale}%;aspect-ratio:${w}/${h}" aria-label="${name}" disabled><span class="visual" aria-hidden="true">${id}</span></button>`
  }).join('')
  const icon = (d: string, size=20) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`
  const close = `<button type="button" class="close" aria-label="Fermer">${icon('M6 6l12 12M6 18L18 6')}</button>`
  const eye = icon('M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Zm13 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',17)
  const medal = icon('M3 5l5 4 4-6 4 6 5-4-2 12H5L3 5Zm3 16h12',17)
  const bid = icon('m13 4 7 7m-9-5 7 7M6 11l7 7m-9-5 7 7m-5-9 5-5m2 12 5-5m-3 3 6 6M2 22h8',22)
  const help = icon('M22 12A10 10 0 1 0 2 12a10 10 0 0 0 20 0ZM9.5 9a2.5 2.5 0 1 1 4 2c-1.5 1-1.5 1.5-1.5 2.2M12 17h.01',17)
  return new Response(`<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#ffffff">
<title>Ton logo en direct · Enchères Caractère Agency</title>
<meta name="description" content="Choisis le fond animé ou une des 9 cases sur la tenue. Ajoute ton logo et enchéris pour le voir en direct pendant au moins 60 secondes.">
<style>${sponsorCSS}${auctionCSS}${liveMomentCSS}</style>
</head>
<body>
<header class="mast">
  <nav aria-label="Live Caractère">
    <div class="wordmark"><svg aria-hidden="true" viewBox="0 0 36 34" width="34" height="32"><path fill="currentColor" d="M35 1H20C9 1 3 8 1 16c-2 10 5 17 15 17h11l3-8H17c-5 0-8-3-7-8 1-5 5-8 10-8h12zM18 13h13l-3 8H15z"/></svg>Caractère<span>Agency</span></div>
    <button type="button" class="help" data-help>${help}<span>Comment enchérir ?</span></button>
    <a class="direct" href="/live/direct">${icon('M8 8a6 6 0 0 0 0 8m8-8a6 6 0 0 1 0 8M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14M14 12a2 2 0 1 0-4 0 2 2 0 1 0 4 0Z',18)}Voir le live</a>
  </nav>
</header>
<main id="arene">
  <div class="intro">
    <h1>Ton logo en direct</h1>
    <p>Choisis ta case, ajoute ton logo et confirme.<br><strong>60 s minimum à l’écran</strong> par enchère validée.</p>
    <p id="booking-status" role="status">Chargement des enchères…</p>
    <div id="my-bids" hidden></div>
  </div>
  <section class="viewer" aria-label="Le mannequin en direct">
    <div class="scene" id="set">
      ${sponsorArt}
      ${liveMomentMarkup}
      <figure class="cast" id="mannequin">
        <img src="${mannequinImage}" alt="Mannequin en tenue noire avec neuf emplacements publicitaires" width="1025" height="1534">
        ${marks}
      </figure>
      <button class="backdrop-hit" type="button" data-zone="9" data-name="Fond animé" data-dim="Logo animé de chaque côté du mannequin" aria-label="Fond animé" disabled></button>
      <div class="ticker"><span id="signal">Live</span><span class="clock"><span class="sr">Temps écoulé depuis le début du live</span><time id="official-clock">—</time></span></div>
      <button type="button" id="motion" aria-label="Mettre l’animation en pause" aria-pressed="false">
        ${icon('M9 6v12M15 6v12',20)}${icon('M7 5l11 7-11 7V5Z',20)}
      </button>
      <span class="watermark" id="scene-label">Fond animé · 10</span>
    </div>
    <div class="credits">
      <span>${eye}<strong id="site-visitors">—</strong> visiteurs du site</span>
      <a href="#cases" id="jump-cases" hidden></a>
    </div>
  </section>
  <div class="options">
    <section class="premium" aria-labelledby="premium-title">
      <div class="line"><span class="num">10</span><h2 id="premium-title">Fond animé</h2><span class="ribbon">${medal}Le plus visible</span></div>
      <p>Ton logo en grand des deux côtés du mannequin et sur le bandeau animé.</p>
      <button type="button" class="primary" id="premium-cta" disabled>${bid}<span>Enchérir sur le fond</span><strong>—</strong></button>
    </section>
    <section class="roster" aria-labelledby="spots-title" id="cases">
      <div class="line"><h2 id="spots-title">Les 9 cases de la tenue</h2><span id="starting-price"></span></div>
      <p id="slot-hint">Touche une case pour enchérir, même si un logo est déjà visible.</p>
      <ul id="live-brand-list" aria-label="Prochaine enchère par case"></ul>
    </section>
    <button class="how" type="button" data-help>${help}Comment enchérir ?</button>
  </div>
</main>
<dialog id="guide" aria-labelledby="guide-heading">
  <div class="sheet-head"><h2 id="guide-heading">Comment enchérir ?</h2>${close}</div>
  <div class="sheet-body">
    <ol class="steps">
      <li><strong>Choisis ton emplacement</strong><p>La case 10 habille tout le fond. Les cases 1 à 9 sont sur la tenue. Le prix affiché est celui de ta prochaine enchère. Il augmente à chaque réservation. Tu peux enchérir même sur une case occupée.</p></li>
      <li><strong>Ajoute ton logo ou écris ta marque</strong><p>Vérifie l’aperçu et le montant, puis confirme. Ton logo ou ton texte sera public.</p></li>
      <li><strong>Suis ton passage en direct</strong><p>Une fois validée, ton enchère réserve au moins 60 secondes à l’écran, même si une autre marque enchérit. S’il y a une file, ta minute commence à ton tour. Le chrono indique depuis combien de temps le live a commencé.</p></li>
    </ol>
    <h3>Quand payer ?</h3>
    <dl class="fees">
      <div><dt>1, 5 ou 100 DA</dt><dd>Offert</dd></div>
      <div><dt>500 DA</dt><dd>À régler au prochain virement</dd></div>
      <div><dt>Dès 1 000 DA</dt><dd>BaridiMob, solde dû inclus</dd></div>
    </dl>
    <p>Pour un virement, tu as 10 minutes pour payer, envoyer le reçu sur WhatsApp et confirmer l’envoi ici. La régie vérifie le paiement avant la diffusion.</p>
    <button class="primary dismiss" type="button">Choisir mon emplacement</button>
  </div>
</dialog>
<dialog id="booking" aria-labelledby="booking-title">
  <div class="sheet-head"><h2 id="booking-title" tabindex="-1"></h2>${close}</div>
  <div id="booking-body" class="sheet-body"></div>
  <p id="booking-notice" role="status"></p>
</dialog>
<template id="upload-icon">${icon('M12 16V3m-5 5 5-5 5 5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4',23)}</template>
<template id="next-icon">${icon('m9 6 6 6-6 6',17)}</template>
<script>${paintScript}${bookingScript}</script>
</body>
</html>`, {
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' },
  })
}
