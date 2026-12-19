import { positions, mannequinImage, sponsorCSS, sponsorArt } from '../artwork'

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
${sponsorCSS.replace(/(\.fizz\{[^}]*?;)(--logo:url\("[^"]+"\))\}/, "$1}body{$2}")}
.fizz::before{content:"";position:absolute;inset:0;background:var(--logo) 0 0/16.67% 18% repeat;opacity:.34;mask-image:linear-gradient(90deg,#000 0 18%,transparent 24% 76%,#000 82%);pointer-events:none}.fizz .splash-a,.fizz .splash-b{width:22%;opacity:.88}
#schweppes-look-label{position:absolute;z-index:2;left:0;bottom:0;margin:0;padding:.3rem .5rem;background:#fff;color:#1b1b1b;font:750 clamp(.55rem,1.8cqw,.75rem)/1.1 system-ui,sans-serif;border-left:2px solid #f2be00;pointer-events:none}
.position.schweppes-look,.position.schweppes-look:disabled{color:transparent;border-color:transparent}.position.schweppes-look .imagebox,.position.schweppes-look .initial{visibility:hidden}.position.schweppes-look::after{content:"";position:absolute;inset:2%;background:var(--logo) center/contain no-repeat;pointer-events:none}
*{box-sizing:border-box}
:root{color-scheme:light;--yellow:#ffcd07;--ink:#131416;--white:#fdfdfd;--u:min(1vw,.676vh);font-family:"Helvetica Neue",Arial,system-ui,sans-serif}
html,body{margin:0;color:var(--ink);background:var(--white);overflow:hidden}
button,a{font:inherit;color:inherit;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
button{cursor:pointer;padding:0;border:0;background:none}
:focus-visible{outline:3px solid #ea8b03;outline-offset:3px}
[hidden]{display:none!important}
body #onair{height:100vh;height:100dvh;width:100%;display:grid!important;grid-template-rows:7.5% 70% 22.5%;grid-template-areas:"bar" "model" "live";overflow:hidden;background:var(--white);position:relative}
.head{grid-area:bar;margin:auto;display:flex;align-items:center;justify-content:space-between;width:min(90vw,65vh);gap:1vw;z-index:3}
.wordmark{display:flex;align-items:center;gap:calc(1.5 * var(--u));font-size:calc(5.45 * var(--u));font-weight:950;line-height:.9;letter-spacing:-.075em;margin:0}
.wordmark small{font-size:.51em;letter-spacing:-.035em;border-left:1px solid #c8c8c8;padding-left:.56em;font-weight:650;line-height:1.4}
.signal{display:flex;align-items:center;gap:calc(2 * var(--u));font-size:calc(3.6 * var(--u));letter-spacing:-.02em;font-weight:750;font-variant-numeric:tabular-nums}
#state{display:flex;align-items:center;gap:.45em;font-size:.78em;text-transform:uppercase;letter-spacing:.035em;font-weight:850}
#state:before{content:"";width:.68em;height:.68em;border-radius:50%;background:#aaa}
[data-status=active] #state:before{background:#ee2d39;box-shadow:0 0 0 .22em #ef272213}
[data-status=sync] #state:before{background:#e59800}
#time{padding:.38em .65em;background:#f1f1ef;border-radius:2em;line-height:1}
.display{grid-area:model;display:grid;place-items:center;min-height:0;min-width:0;position:relative;isolation:isolate}
.model{margin:0;position:relative;container-type:inline-size;width:min(99vw,46.4vh);width:min(99vw,46.4dvh);aspect-ratio:1025/1534}
.model>img{display:block;width:100%}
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
.deck{grid-area:live;display:grid;background:var(--ink);color:white;min-height:0;overflow:hidden;position:relative;container-type:size;grid-template-rows:53% 25% 22%}
.deck:before{content:"";position:absolute;inset:0 0 auto;height:1.6cqh;background:#27282b}
.track{position:absolute;top:0;left:0;width:100%;height:1.6cqh;background:var(--yellow);transform-origin:left;z-index:1;transform:scaleX(0)}
.track.play{animation:progress 7s linear forwards}
@keyframes progress{from{transform:scaleX(0)}to{transform:scaleX(1)}}
.feature{display:grid;align-items:center;grid-template-columns:auto minmax(0,1fr) auto;width:min(90cqw,218cqh);gap:min(4cqw,7cqh);justify-self:center;padding-top:2cqh;min-width:0}
.hero-logo{width:min(24cqw,40cqh);height:min(22cqw,37cqh);overflow:hidden;border-radius:3cqh;padding:2.4cqh;background:white;color:#111}
.hero-logo>.imagebox{width:100%;height:100%}
.hero-logo.dark,.mini.dark{background:#242529;color:white}
.hero-logo .initial{font-size:19cqh;letter-spacing:-.05em;font-weight:950;text-align:center}
.info{min-width:0}
p{margin:0}
.ident{font-size:min(3cqw,5.3cqh);color:var(--yellow);line-height:1.2;font-weight:700}
.name{font-size:min(6.8cqw,12.6cqh);line-height:1.04;font-weight:850;letter-spacing:-.045em;overflow-wrap:anywhere;text-wrap:balance;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;margin:.16em 0 0;text-align:start}
.name.long{font-size:min(4.7cqw,8.2cqh)}
.feature.swap .hero-logo,.feature.swap .info{animation:new-logo .4s ease-out both}
@keyframes new-logo{from{opacity:.15;transform:translateY(.5em)}to{opacity:1;transform:none}}
#pause{display:grid;place-items:center;width:min(9.2cqw,16cqh);height:min(9.2cqw,16cqh);border:1px solid #59595f;border-radius:50%;color:white}
#pause svg{width:46%;fill:currentColor}
#pause[aria-pressed=true] .pause-mark,#pause[aria-pressed=false] .play-mark{display:none}
#choices{justify-self:center;display:flex;align-items:center;justify-content:center;gap:min(1.45cqw,2.3cqh);width:min(91cqw,218cqh)}
.mini{display:grid;place-items:center;aspect-ratio:1;width:min(10.5cqw,16.5cqh);flex-shrink:1;min-width:0;border-radius:20%;background:#fff;color:var(--ink);padding:min(.65cqw,1.1cqh);font-size:6.3cqh;font-weight:850;position:relative;opacity:.78;transition:opacity .2s,transform .2s}
.mini[aria-pressed=true]{opacity:1;outline:min(.55cqw,1cqh) solid var(--yellow);outline-offset:min(.42cqw,.72cqh)}
.mini:hover,.mini:focus-visible{opacity:1;transform:translateY(-.8cqh)}
.mini .imagebox{position:absolute;inset:8%}
.participate{display:flex;justify-content:center;align-items:center;gap:1.5cqh;color:var(--ink);background:var(--yellow);text-decoration:none;font-weight:850;font-size:min(4.2cqw,7.1cqh);letter-spacing:-.03em;border-top:1px solid #ffffff12}
.participate{padding-bottom:min(env(safe-area-inset-bottom,0px),2.2dvh)}
.participate:focus-visible{outline-offset:-4px;outline-color:white}
.participate svg{height:1.13em;width:1.13em}
.participate:hover{background:#ffdb4b}
.participate .web{font-weight:550;display:none}
.tv .participate .web{display:inline}
.tv .participate .link{display:none}
.tv #pause{visibility:hidden}
@media(max-aspect-ratio: 1/2){
  body #onair{grid-template-rows:8% 66% 26%}
  .model{width:min(100vw,44vh);width:min(100vw,44dvh)}
  .mini{font-size:min(4cqw,6.6cqh)}
}
@media(min-aspect-ratio: 4/5){
  body #onair{grid-template-columns:54% 46%;grid-template-rows:12% 88%;grid-template-areas:"bar live" "model live"}
  .head{width:89%}
  .model{width:min(53vw,58.4vh);width:min(53vw,58.4dvh)}
  .wordmark{font-size:min(3.2vw,5.5vh)}
  .signal{font-size:min(1.92vw,3vh)}
  .deck{grid-template-rows:60% 25% 15%;padding:0 3.4vw;overflow:hidden}
  .deck:before,.track{height:.7cqh}
  .feature{display:flex;flex-direction:column;justify-content:center;align-items:start;position:relative;width:100%;gap:4cqh;padding-top:6cqh}
  .hero-logo{width:100%;height:min(44cqw,29cqh);border-radius:min(3cqw,2cqh);padding:3cqh}
  .info{max-width:100%;padding-right:14cqw}
  .name{font-size:min(9cqw,6.4cqh)}
  .name.long{font-size:min(6.7cqw,4.5cqh)}
  .ident{font-size:min(4cqw,2.5cqh)}
  #pause{position:absolute;right:0;bottom:6cqh;width:10cqw;height:10cqw}
  #choices{align-content:center;justify-content:start;flex-wrap:wrap;width:100%;gap:min(2cqh,3.5cqw)}
  .mini{width:min(16cqw,9cqh);font-size:4cqw;border-radius:15%}
  .participate{align-self:center;justify-self:stretch;font-size:min(4.4cqw,3cqh);height:8cqh;border-radius:6cqh}
}
@media(prefers-reduced-motion:reduce){
  .feature.swap .hero-logo,.feature.swap .info,.position .imagebox,.track.play{animation:none}
}
.imagebox.schweppes-brand{background:var(--logo) center/contain no-repeat}.mini:has(.schweppes-brand){background:#fff}
[data-featured="bifa"]{--featured-logo:url("/live-brand-bifa.jpg")}
[data-featured="condor"]{--featured-logo:url("/live-brand-condor.jpg")}
[data-featured="yassir-market"]{--featured-logo:url("/live-brand-yassir-market.jpg")}
.position.schweppes-look[data-featured]::after{inset:0;background:var(--featured-logo) center/contain no-repeat}
.imagebox[data-featured]{background:#fff var(--featured-logo) center/contain no-repeat}
</style>
</head>
<body>
<div id="onair" role="main">
  <header class="head">
    <h1 class="wordmark">Caractère<small>Agency</small></h1>
    <div class="signal"><span id="state">Connexion</span><time id="time" aria-label="Temps restant" hidden></time></div>
  </header>
  <div class="display">
    <figure class="model" aria-label="Mannequin et marques du live, fond animé Schweppes">
      <img src="${mannequinImage}" width="1025" height="1534" style="height:auto" alt="Mannequin en tenue noire">
      ${sponsorArt}
      ${marks}
      <p id="schweppes-look-label" hidden>Habillage du live</p>
    </figure>
  </div>
  <section class="deck" aria-label="Marques à l’écran">
    <div class="track" aria-hidden="true"></div>
    <div class="feature">
      <div class="hero-logo imagebox" aria-hidden="true"></div>
      <div class="info"><p class="ident">À l’écran</p><p class="name" dir="auto">Chargement…</p></div>
      <button id="pause" type="button" aria-pressed="false" aria-label="Suspendre le défilement" hidden>
        <svg viewBox="0 0 20 20" aria-hidden="true"><path class="pause-mark" d="M4 3h4v14H4zm8 0h4v14h-4z"/><path class="play-mark" d="M5 2v16l13-8z"/></svg>
      </button>
    </div>
    <div id="choices" role="group" aria-label="Choisir une marque à mettre en avant"></div>
    <a class="participate" href="/live#arene"><span class="link">Voir les enchères</span><span class="web">Ton logo ici ? Lien en bio</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14"/></svg></a>
  </section>
</div>
<script>
(() => {
  'use strict';
  const q = (s) => document.querySelector(s);
  const stage = q('#onair'), state = q('#state'), clock = q('#time');
  const bar = q('.track'), feature = q('.feature'), hero = q('.hero-logo');
  const title = q('.name'), caption = q('.ident'), pause = q('#pause');
  const choices = q('#choices'), positions = [...document.querySelectorAll('.position')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const tv = new URLSearchParams(location.search).get('studio') === '1';
  stage.classList.toggle('tv', tv);
  let list = [], active = -1, paused = !tv && reduce.matches, next, sync, timer;
  let version, waiting = false, stale = false, open = false;
  const labels = positions.map(b => b.dataset.label).concat('Arrière-plan');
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

  function schedule() {
    clearTimeout(next); bar.classList.remove('play');
    if (paused || list.length < 2 || document.hidden) return;
    void bar.offsetWidth;
    bar.classList.add('play');
    next = setTimeout(() => {
      const i = list.findIndex(entry => entry.index === active);
      select(list[(i+1) % list.length]);
    }, 7000);
  }

  function select(entry) {
    active = entry.index;
    for (const b of [...positions, ...choices.children]) b.setAttribute('aria-pressed',String(Number(b.dataset.index) === active));
    picture(entry,hero,'hero');
    caption.textContent = entry.tag + (entry.text ? '  /  ' + entry.label : '');
    title.textContent = entry.text || entry.label;
    title.classList.toggle('long',title.textContent.length > 14);
    feature.classList.remove('swap'); void feature.offsetWidth; feature.classList.add('swap');
    schedule();
  }

  const featuredZones = { 1: {key:"bifa", name:"Bifa"}, 5: {key:"condor", name:"Condor"}, 6: {key:"yassir-market", name:"Yassir Market"} };
  const baselineMarks = ["9dc5c848-f20d-432c-bb17-e525f008eeab","c7adcfa0-7440-4c25-b0e6-539e67bdacfe","7d9f4f98-3824-4c58-b097-d36f48a7b33d","5ebb0f33-2e15-42ff-bb99-7f85d7d0f6ca","b18bbfc8-2140-4062-a453-bd474e6e632b","fcb4c767-539a-40bc-8cf4-26df611ac5eb","240d9be1-dfb0-44bd-a454-e48236c7f0bd","9baf2185-380b-4f91-ba27-4f623fb7463b","0453a42e-5e13-425d-8fd7-3dc09806b047"];
  const isSchweppesLook = (i, live, visual) => {
    const now = Number(live?.now);
    if (i >= 9 || !live?.open || !Number.isFinite(now) || now >= 1797786000000) return false;
    if (!visual || visual.id === baselineMarks[i]) return true;
    const guaranteedUntil = live.spots?.[i]?.lockedUntil;
    return Number.isFinite(guaranteedUntil) && guaranteedUntil > 0 && now >= guaranteedUntil + 2000;
  };
  function draw(raw, data) {
    let takeoverCount = 0;
    positions.forEach((button,i) => {
      const takeover = isSchweppesLook(i,data,raw?.[i]);
      button.classList.toggle("schweppes-look",takeover);
      if (takeover && featuredZones[i]) button.dataset.featured = featuredZones[i].key;
      else delete button.dataset.featured;
      if (takeover) takeoverCount++;
    });
    q("#schweppes-look-label").hidden = takeoverCount === 0;
    const items = labels.map((label,i) => isSchweppesLook(i,data,raw?.[i])
      ? {index:i,label,text:featuredZones[i]?.name || 'Schweppes',src:'',sponsor:true,featured:featuredZones[i]?.key,tag:'Case '+String(i+1).padStart(2,'0'),key:featuredZones[i]?.key || 'schweppes-look'}
      : readEntry(raw?.[i],i));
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
      if (!item) { b.textContent = String(i+1); return; }
      picture(item,b,'mark');
      b.onclick = () => select(item);
    });
    const buttons = list.map(entry => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'mini'; b.dataset.index = entry.index;
      b.setAttribute('aria-label',entry.tag + ' · ' + (entry.text || entry.label));
      b.onclick = () => select(entry);
      picture(entry,b,'mini');
      return b;
    });
    choices.replaceChildren(...buttons);
    pause.hidden = list.length < 2 || tv;
    const current = list.find(e => e.index === active);
    if (!list.length) {
      clearTimeout(next); active = -1; bar.classList.remove('play');
      positions.forEach(b=>b.setAttribute('aria-pressed','false'));
      hero.textContent = '9'; caption.textContent = 'Caractère Agency';
      title.textContent = 'La première place est libre';
      return;
    }
    select((!paused && changed) || current || list[0]);
  }
  function togglePause(flag) {
    paused = flag;
    pause.setAttribute('aria-pressed',String(flag));
    pause.setAttribute('aria-label',flag?'Reprendre le défilement':'Suspendre le défilement');
    schedule();
  }
  pause.onclick = () => togglePause(!paused);
  togglePause(paused);

  function tick() {
    const seconds = sync ? Math.max(0,Math.ceil((sync.remain - (performance.now()-sync.at))/1000)) : null;
    clock.hidden = seconds === null;
    if (seconds !== null) clock.textContent = [Math.floor(seconds/3600), Math.floor(seconds/60)%60,seconds%60].map(t=>String(t).padStart(2,'0')).join(':');
    const done = seconds === 0;
    const status = stale ? 'sync' : done ? 'end' : open ? 'active' : 'off';
    if (status === stage.dataset.status) return;
    stage.dataset.status = status;
    state.textContent = stale ? 'Reconnexion' : done ? 'Terminé' : open ? 'En direct' : 'En attente';
    q('.link').textContent = open && !done && !stale ? 'Prendre une place' : 'Voir les enchères';
    q('.web').textContent = done ? 'Caractère Agency' : 'Ton logo ici ? Lien en bio';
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
      const stamp = t => typeof t === 'number' ? t : Date.parse(t);
      const remain = stamp(data.end) - stamp(data.now);
      if (Number.isFinite(remain)) sync = {remain,at:performance.now()};
      open = Boolean(data.open); stale = false;
      draw(data.visuals, data);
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
