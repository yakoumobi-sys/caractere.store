import { positions, mannequinImage, sponsorCSS, sponsorArt, paintScript } from '../artwork'

import { liveMomentCSS, liveMomentMarkup, liveMomentScript } from "../live-moment"

// Independent of the reservation form, including when used as a TikTok link source.
export function GET() {
  const marks = positions.map(([id,name,x,y,w,h,width]) =>
    `<button type="button" disabled class="position" aria-label="${name}" data-index="${id-1}" data-label="${name}" style="left:${x}%;top:${y}%;width:${width * (id >= 6 ? 1.30 : id >= 4 ? 1.22 : 1)}%;aspect-ratio:${w}/${h}">${id}</button>`
  ).join('')
  return new Response(`<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#fdfdfd">
<title>Le mannequin en direct · Caractère Agency</title>
<style>
${sponsorCSS}
${liveMomentCSS}
#schweppes-look-label{position:absolute;z-index:2;left:0;bottom:0;margin:0;padding:.3rem .5rem;background:#fff;color:#1b1b1b;font:750 clamp(.55rem,1.8cqw,.75rem)/1.1 system-ui,sans-serif;border-left:2px solid #f2be00;pointer-events:none}
.position.schweppes-look,.position.schweppes-look:disabled{color:transparent;border-color:transparent}.position.schweppes-look .imagebox,.position.schweppes-look .initial{visibility:hidden}.position.schweppes-look::after{content:"";position:absolute;inset:2%;background:var(--logo) center/contain no-repeat;pointer-events:none}
*{box-sizing:border-box}
:root{color-scheme:light;--yellow:#ffcd07;--ink:#131416;--white:#fdfdfd;--u:min(1vw,.676vh);font-family:"Helvetica Neue",Arial,system-ui,sans-serif}
html,body{margin:0;color:var(--ink);background:var(--white);overflow:hidden}
button,a{font:inherit;color:inherit;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
button{cursor:pointer;padding:0;border:0;background:none}
:focus-visible{outline:3px solid #ea8b03;outline-offset:3px}
[hidden]{display:none!important}
body #onair{height:100vh;height:100dvh;width:100%;display:grid!important;grid-template-rows:clamp(54px,7.5dvh,90px) clamp(58px,9.5dvh,100px) minmax(0,1fr);grid-template-areas:"bar" "live" "model";overflow:hidden;background:var(--white);position:relative}
.head{grid-area:bar;margin:auto;display:grid;grid-template-columns:minmax(0,1fr) auto auto;align-items:center;width:min(95%,50rem);gap:clamp(5px,2.1vw,16px);z-index:3}
.wordmark{display:flex;align-items:center;gap:.28em;font-size:clamp(15px,4.3vw,30px);font-weight:950;line-height:.9;letter-spacing:-.075em;margin:0;white-space:nowrap}
.wordmark small{font-size:.51em;letter-spacing:-.035em;border-left:1px solid #c8c8c8;padding-left:.45em;font-weight:650;line-height:1.4}
.signal{display:flex;align-items:center;gap:clamp(4px,1vw,10px);font-size:clamp(11px,3.2vw,19px);letter-spacing:-.02em;font-weight:750;font-variant-numeric:tabular-nums;white-space:nowrap}
#state{display:flex;align-items:center;gap:.45em;font-size:.78em;text-transform:uppercase;letter-spacing:.035em;font-weight:850}
#state:before{content:"";width:.68em;height:.68em;border-radius:50%;background:#aaa}
[data-status=active] #state:before{background:#ee2d39;box-shadow:0 0 0 .22em #ef272213}
[data-status=sync] #state:before{background:#e59800}
#time{padding:.38em .65em;background:#f1f1ef;border-radius:2em;line-height:1}
.display{grid-area:model;min-height:0;min-width:0}
.position{position:absolute;transform:translate(-50%,-50%);display:grid;place-items:center;z-index:1;border-radius:.4cqw}
.position:before{content:"";inset:-1.25cqw;position:absolute;border-radius:1.2cqw}
.position[aria-pressed=true]:before{background:linear-gradient(var(--yellow) 0 0) top left,linear-gradient(var(--yellow) 0 0) top left,linear-gradient(var(--yellow) 0 0) bottom right,linear-gradient(var(--yellow) 0 0) bottom right;background-size:2cqw .48cqw,.48cqw 2cqw,2cqw .48cqw,.48cqw 2cqw;background-repeat:no-repeat;border-radius:0}
.position .imagebox{position:absolute;inset:0;animation:pop .6s ease-out both;border-radius:.55cqw;overflow:hidden}
.position .imagebox.light{background:var(--white)}
.position .initial{color:white;line-height:1.05;font-weight:850;font-size:2.5cqw;overflow-wrap:anywhere;text-align:center;max-width:100%;max-height:100%;overflow:hidden}
.position:disabled{cursor:default;color:#d8d8d8;font:600 2.55cqw Arial;border:1px dashed #fffa}
.imagebox{display:grid;place-items:center;min-width:0;min-height:0;grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr)}
.imagebox img{height:100%;width:100%;object-fit:contain;display:block}
@keyframes pop{from{opacity:.2;transform:scale(.74)}60%{transform:scale(1.045)}to{opacity:1;transform:scale(1)}}
 .deck{grid-area:live;display:grid;place-items:center;background:var(--ink);color:white;min-height:0;overflow:hidden;position:relative;container-type:size}
.deck:before,.track{position:absolute;top:0;left:0;width:100%;height:2px}
.deck:before{content:"";background:#303038}
.track{background:var(--yellow);transform-origin:left;z-index:1;transform:scaleX(0)}
.track.play{animation:progress 5s linear forwards}
@keyframes progress{from{transform:scaleX(0)}to{transform:scaleX(1)}}
.feature{display:grid;align-items:center;grid-template-columns:auto minmax(0,1fr) auto;width:min(95%,48rem);gap:clamp(8px,3vw,20px);min-width:0}
.hero-logo{width:66cqh;height:66cqh;overflow:hidden;border-radius:10cqh;padding:6cqh;background:white;color:#111}
.hero-logo>.imagebox{width:100%;height:100%}
.hero-logo.dark{background:#242529;color:white}
.hero-logo .initial{font-size:27cqh;letter-spacing:-.05em;font-weight:950;text-align:center}
.info{min-width:0}
p{margin:0}
.ident{font-size:clamp(10px,2.85vw,14px);color:var(--yellow);line-height:1.1;font-weight:750}
.name{font-size:clamp(16px,4.8vw,29px);line-height:1.04;font-weight:850;letter-spacing:-.035em;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;margin:.14em 0 0}
.name.long{font-size:clamp(14px,4vw,23px)}
.feature.swap .hero-logo,.feature.swap .info{animation:new-logo .4s ease-out both}
@keyframes new-logo{from{opacity:.15;transform:translateY(.35em)}to{opacity:1;transform:none}}
#pause{padding:.55em .35em;color:#f1f1f1;font-weight:650;font-size:clamp(10px,2.7vw,13px);text-decoration:underline;text-underline-offset:3px}
.participate{display:grid;place-items:center;text-align:center;min-height:34px;padding:.5em .64em;color:var(--ink);background:var(--yellow);border-radius:.55em;text-decoration:none;font-weight:850;font-size:clamp(10px,3vw,15px);line-height:1.04}
.participate:hover{background:#ffdb4b}
.tv #pause{display:none}
@media(max-width:440px){.signal{flex-direction:column;gap:3px}.head{gap:7px}.wordmark{font-size:clamp(15px,4.5vw,23px)}#time{padding:.32em .48em}}
@media(prefers-reduced-motion:reduce){
  .feature.swap .hero-logo,.feature.swap .info,.position .imagebox,.track.play{animation:none}
}
.imagebox.schweppes-brand{background:var(--logo) center/contain no-repeat}
.position.schweppes-look[data-featured]::after{inset:0;background:var(--featured-logo) center/contain no-repeat}
.imagebox[data-featured]{background:#fff var(--featured-logo) center/contain no-repeat}
#schweppes-look-label{background:#161512aa;color:white;bottom:1.3%;left:1.5%;border:0;padding:.36em .65em;border-radius:.45em;font-size:min(2.2cqw,1.7cqh)}
/* Show the top 82% of the photo. Scale the nine placements along with it. */
.model{top:0;bottom:auto;height:min(122%,228cqw)}
.display .plinth,.display .floor{display:none}
.position{box-shadow:none;box-sizing:border-box}
.position.schweppes-look:not([data-featured]):after{inset:-10%}
.position.schweppes-look[data-index="0"]:after{inset:-48%}
.position[data-index="0"]{top:4.6%!important}
.position.schweppes-look[data-index="2"]:after{inset:2%}
.position[data-index="0"] .imagebox{inset:-22%}
.position .imagebox.dark{background:#161616}
.position .imagebox .initial{font-size:2.25cqw}
.position .imagebox:has(.initial){inset:-20%}
@media(min-aspect-ratio:4/5){.deck{background:#14141a}}
</style>
</head>
<body>
<div id="onair" role="main">
  <header class="head">
    <h1 class="wordmark">Caractère<small>Agency</small></h1>
    <a class="participate" href="/live#arene">Enchérir sur une case</a>
    <div class="signal"><span id="state">Connexion</span><time id="time" aria-label="Temps écoulé depuis le début du live" hidden></time></div>
  </header>
  <section class="deck" aria-labelledby="brand-label">
    <div class="track" aria-hidden="true"></div>
    <div class="feature">
      <div class="hero-logo imagebox" aria-hidden="true"></div>
      <div class="info"><h2 class="ident" id="brand-label">Marques en place. À vous de jouer.</h2><p class="name" dir="auto">Chargement…</p></div>
      <button id="pause" type="button" aria-pressed="false" aria-label="Suspendre le défilement" hidden>Pause</button>
    </div>
  </section>
  <div class="display scene">
    ${sponsorArt}
    ${liveMomentMarkup}
    <figure class="model cast" aria-label="Mannequin et marques du live">
      <img src="${mannequinImage}" width="1025" height="1534" style="height:auto" alt="Mannequin en tenue noire">
      ${marks}
    </figure>
    <p id="schweppes-look-label" hidden>Habillage du live</p>
  </div>
</div>
<script>
(() => {
  'use strict';
  ${paintScript}
  ${liveMomentScript}
  const q = (s) => document.querySelector(s);
  const announceAccepted = liveAcceptance(q('.live-moment'));
  const stage = q('#onair'), state = q('#state'), clock = q('#time');
  const bar = q('.track'), feature = q('.feature'), hero = q('.hero-logo');
  const title = q('.name'), pause = q('#pause'), cta = q('.participate');
  const positions = [...document.querySelectorAll('.position')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const tv = new URLSearchParams(location.search).get('studio') === '1';
  stage.classList.toggle('tv', tv);
  let list = [], rotation = [], active = -1, paused = !tv && reduce.matches, next, sync, timer;
  let version, waiting = false, stale = false, open = false, onHold = false;
  const labels = positions.map(b => b.dataset.label).concat('Fond animé');
  const cache = new Map();

  function readEntry(raw, index) {
    const text = typeof raw?.text === 'string' ? raw.text.replace(/[\\u200e\\u200f\\u202a-\\u202e\\u2066-\\u2069]/g,'').trim().slice(0,120) : '';
    let src = '';
    if (typeof raw?.src === 'string') {
      try {
        const url = new URL(raw.src,location.origin);
        const id = url.searchParams.get('id');
        if (url.origin === location.origin && ['/api/poses','/live'].includes(url.pathname)
          && url.searchParams.get('image') === 'display' && url.searchParams.get('zone') === String(index)
          && /^[a-f0-9-]{36}$/.test(id || '')) {
          src = '/live?image=display&zone=' + index + '&id=' + id;
        }
      } catch {}
    }
    if (!text && !src) return null;
    const label = labels[index];
    const tag = 'Case ' + String(index + 1).padStart(2, '0');
    return { index, text, src, label, tag, key:JSON.stringify([src,text]) };
  }

  // Use a contrasting plate only when an uploaded mark needs it.
  function tone(img) {
    const test = document.createElement('canvas');
    test.width = test.height = 30;
    const ctx = test.getContext('2d');
    if (!ctx) return '';
    ctx.drawImage(img,0,0,30,30);
    const pixels = ctx.getImageData(0,0,30,30).data;
    let light = 0, n = 0;
    for (let i = 0; i < pixels.length; i += 4) {
      if (pixels[i+3] < 100) continue;
      n++; light += .21*pixels[i] + .72*pixels[i+1] + .07*pixels[i+2];
    }
    return n > 840 || !n ? '' : light/n > 160 ? 'dark' : light/n < 100 ? 'light' : '';
  }

  function picture(entry, parent, mode) {
    const box = document.createElement('span');
    box.className = entry.sponsor && !entry.featured ? 'imagebox schweppes-brand' : 'imagebox';
    if (entry.featured) box.dataset.featured = entry.featured;
    const plate = mode === 'mark' ? box : parent;
    plate.classList.remove('light','dark');
    function fallback() {
      const t = document.createElement('span');
      t.dir = 'auto'; t.className = 'initial';
      t.textContent = mode === 'mark' ? (entry.text || String(entry.index+1)) :
        (Array.from(entry.text)[0] || String(entry.index+1)).toUpperCase();
      box.replaceChildren(t);
    }
    if (entry.sponsor) {
      box.setAttribute('aria-hidden','true');
    } else if (entry.src) {
      const img = new Image();
      img.alt = ''; img.decoding = 'async';
      img.onload = () => {
        if (!box.isConnected) return;
        if (!cache.has(entry.src)) {
          try { cache.set(entry.src,tone(img)); } catch { cache.set(entry.src,''); }
        }
        if (cache.get(entry.src)) plate.classList.add(cache.get(entry.src));
      };
      img.onerror = () => {
        if (!box.isConnected) return;
        fallback();
        if (!stale) setTimeout(() => {
          if (box.isConnected && box.querySelector('.initial')) {
            box.replaceChildren(img); img.src = entry.src;
          }
        }, 12000);
      };
      img.src = entry.src;
      box.append(img);
    } else fallback();
    parent.replaceChildren(box);
  }

  function brandKey(entry) {
    return entry?.text?.trim().toLowerCase() || entry?.src || entry?.key;
  }
  function schedule() {
    clearTimeout(next); bar.classList.remove('play');
    if (paused || rotation.length < 2 || document.hidden) return;
    void bar.offsetWidth;
    bar.classList.add('play');
    next = setTimeout(() => {
      const i = rotation.findIndex(entry => brandKey(entry) === brandKey(list.find(item => item.index === active)));
      select(rotation[(i+1) % rotation.length]);
    }, 5000);
  }

  function select(entry) {
    active = entry.index;
    for (const b of positions) b.setAttribute('aria-pressed',String(Number(b.dataset.index) === active));
    picture(entry,hero,'hero');
    title.textContent = entry.text || entry.label;
    title.classList.toggle('long',title.textContent.length > 14);
    feature.classList.remove('swap'); void feature.offsetWidth; feature.classList.add('swap');
    schedule();
  }

  function draw(raw, data) {
    let takeoverCount = 0;
    positions.forEach((button,i) => {
      const takeover = isSchweppesLook(i,data,raw?.[i]);
      button.classList.toggle("schweppes-look",takeover);
      if (takeover && featuredZones[i]) button.dataset.featured = featuredZones[i].key;
      else delete button.dataset.featured;
      if (takeover) takeoverCount++;
    });
    q("#schweppes-look-label").hidden = takeoverCount === 0 && !!raw?.[9];
    const items = labels.map((label,i) => isSchweppesLook(i,data,raw?.[i])
      ? {index:i,label,text:featuredZones[i]?.name || 'Schweppes',src:'',sponsor:true,featured:featuredZones[i]?.key,tag:'Case '+String(i+1).padStart(2,'0'),key:featuredZones[i]?.key || 'schweppes-look'}
      : readEntry(raw?.[i],i));
    const backdrop = items[9];
    paintSet(q('.display'), backdrop?.src || '', backdrop?.text || '');
    const key = JSON.stringify(items);
    if (version === key) return;
    version = key;
    const old = list;
    list = items.filter(Boolean);
    const changed = list.find(entry => !old.some(prev=> prev.index === entry.index && prev.key === entry.key));
    for (const url of cache.keys()) if (!list.some(item=>item.src===url)) cache.delete(url);
    positions.forEach((b,i) => {
      const item = items[i];
      if (b.dataset.key === (item?.key || '-')) return;
      b.dataset.key = item?.key || '-';
      b.disabled = !item;
      b.setAttribute('aria-label',labels[i] + (item ? ' · ' + (item.text || item.tag) : ' · libre'));
      if (!item) { b.onclick = null; b.textContent = String(i+1); return; }
      picture(item,b,'mark');
      b.onclick = () => select(item);
    });
    const unique = new Set();
    rotation = list.filter(entry => {
      const key = brandKey(entry);
      if (unique.has(key)) return false;
      unique.add(key);
      return true;
    });
    pause.hidden = rotation.length < 2 || tv;
    const current = list.find(e => e.index === active);
    if (!list.length) {
      clearTimeout(next); active = -1; bar.classList.remove('play');
      positions.forEach(b=>b.setAttribute('aria-pressed','false'));
      hero.textContent = '10';
      title.textContent = 'La première place est libre';
      return;
    }
    select((!paused && backdrop && !old.some(e => e.index === 9 && e.key === backdrop.key) && backdrop) || (!paused && changed) || current || list[0]);
  }
  function togglePause(flag) {
    paused = flag;
    stage.classList.toggle('freeze',flag);
    pause.setAttribute('aria-pressed',String(flag));
    pause.setAttribute('aria-label',flag?'Reprendre le défilement':'Suspendre le défilement');
    pause.textContent = flag ? 'Reprendre' : 'Pause';
    schedule();
  }
  pause.onclick = () => togglePause(!paused);
  togglePause(paused);

  function tick() {
    const now = sync ? sync.now + performance.now() - sync.observed : Date.now();
    const elapsed = liveElapsed(sync, now);
    clock.hidden = elapsed === null;
    if (elapsed !== null && clock.textContent !== elapsed) clock.textContent = elapsed;
    const done = (Number.isFinite(sync?.finish) && now >= sync.finish) || (Number.isFinite(sync?.end) && now >= sync.end);
    const status = stale ? 'sync' : done ? 'end' : onHold ? 'hold' : open ? 'active' : 'off';
    if (status === stage.dataset.status) return;
    stage.dataset.status = status;
    state.textContent = stale ? 'Reconnexion' : done ? 'Terminé' : onHold ? 'En pause' : open ? 'En direct' : 'En attente';
    cta.textContent = open && !done && !stale ? 'Enchérir sur une case' : 'Voir les enchères';
  }
  async function update() {
    if (waiting || document.hidden) return;
    clearTimeout(timer); waiting = true;
    const stop = new AbortController();
    const limit = setTimeout(()=>stop.abort(),8000);
    try {
      const res = await fetch('/live?etat=1&edition=2',{cache:'no-store',credentials:'omit',signal:stop.signal});
      if (!res.ok) throw Error();
      const data = await res.json();
      if (!Array.isArray(data?.spots) || data.spots.length < 9 || !data.visuals || typeof data.visuals !== 'object') throw Error();
      sync = liveClock(data);
      onHold = data.mode === 'paused'; open = Boolean(data.open); stale = false;
      draw(data.visuals, data);
      announceAccepted(data);
    } catch {
      stale = true;
      if (!list.length) title.textContent = 'Connexion en cours…';
      // Preserve the last matching mannequin and list while reconnecting.
    } finally {
      clearTimeout(limit); waiting = false; tick();
      timer = setTimeout(update, 4000);
    }
  }
  document.addEventListener('visibilitychange',()=>{schedule(); if(!document.hidden) update()});
  window.addEventListener('online',update);
  setInterval(tick,1000);
  update();
})();
</script></body></html>`, {
    headers: { 'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow' },
  })
}
