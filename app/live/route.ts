const positions = [
  ['01', 'Casquette', 160, 39], ['02', 'Torse', 160, 133], ['03', 'Ventre', 160, 181],
  ['04', 'Bras droit', 84, 137], ['05', 'Bras gauche', 236, 137],
  ['06', 'Cuisse droite', 127, 260], ['07', 'Cuisse gauche', 193, 260],
  ['08', 'Tibia droit', 121, 351], ['09', 'Tibia gauche', 199, 351],
] as const

const startsAt = '2026-12-19T14:24:40Z'

export function GET() {
  const marks = positions.map(([id, , x, y]) => `<g transform="translate(${x} ${y})"><rect x="-14" y="-12" width="28" height="24" rx="3" fill="#fff"/><text y="5" text-anchor="middle" fill="#171717" font-weight="700">${id}</text></g>`).join('')
  const tiles = positions.map(([id, name]) => `<li><strong>${id}</strong><span>${name}</span><span>1 DA</span></li>`).join('')
  return new Response(`<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta name="description" content="Le lancement de Caractère Agency en live sur TikTok.">
<title>Ton logo sur moi · Caractère Agency</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#fff;color:#171717;font:16px/1.45 system-ui,sans-serif}header,main{width:min(92%,960px);margin:auto}header{padding:1rem 0;border-bottom:1px solid #ddd;display:flex;justify-content:space-between;gap:.75rem;font-weight:800;font-size:.86rem}header span,.eyebrow{color:#7e2c00}main{padding:1.4rem 0 2rem}.eyebrow{margin:0;font-size:.86rem;font-weight:700}h1{font-size:clamp(2.1rem,8vw,4.3rem);line-height:1.02;margin:.25rem 0;letter-spacing:-.05em}p{margin:.45rem 0 1rem}.grid{display:grid;grid-template-columns:1fr 1fr;gap:1rem;align-items:center}figure{margin:0;background:#f4f4f4;border-radius:.75rem;display:grid;place-items:center}svg{display:block;width:min(58%,250px);height:auto}ul{padding:0;list-style:none;margin:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.4rem}li{display:flex;flex-direction:column;gap:.15rem;border:1px solid #ddd;padding:.55rem .45rem;border-radius:.5rem;font-size:.78rem;background:#fff}li strong{color:#7e2c00}li span:last-child{font-weight:800}.countdown{min-height:2.25rem;margin:.25rem 0 1.1rem;font-weight:800;color:#7e2c00}.countdown output{font-variant-numeric:tabular-nums;font-size:1.4rem}.status{font-weight:700;text-align:center;margin:.7rem 0 0}@media(max-width:640px){.grid{grid-template-columns:1fr;gap:.6rem}svg{width:min(40%,155px)}main{padding-top:1rem}header{font-size:.74rem}}
</style></head><body><header><strong>CARACTÈRE AGENCY</strong><span>LIVE TIKTOK</span></header><main>
<p class="eyebrow">Lancement de notre agence de pub</p><h1>Ton logo sur moi.</h1><p>9 cases · 24 h · Dès 1 DA</p>
<p class="countdown" id="live-countdown">Live TikTok prévu à <time datetime="${startsAt}">15 h 24 (heure d’Alger)</time>. <output aria-label="Temps avant le live" aria-live="off"></output></p>
<script>
(() => {
  const countdown = document.getElementById('live-countdown');
  const output = countdown.querySelector('output');
  const start = Date.parse(countdown.querySelector('time').dateTime);
  const tick = () => {
    const seconds = Math.max(0, Math.ceil((start - Date.now()) / 1000));
    if (seconds === 0) {
      countdown.textContent = 'Heure prévue du live atteinte.';
      return false;
    }
    output.value = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
      .map((value) => String(value).padStart(2, '0')).join(':');
    return true;
  };
  if (tick()) {
    const timer = setInterval(() => { if (!tick()) clearInterval(timer); }, 250);
  }
})();
</script>
<div class="grid">
<figure><svg viewBox="0 0 320 410" role="img" aria-label="Tenue avec neuf emplacements numérotés" xmlns="http://www.w3.org/2000/svg">
<path fill="#222" d="M120 48c0-36 80-36 80 0v10h-80zM108 78l29-11c8 19 36 19 46 0l29 11 60 43-34 66-26-14v44H108v-44l-26 14-34-66zM109 224h102l15 161h-48l-18-111-18 111H94z"/>
${marks}</svg></figure>
<div><ul aria-label="Prix de départ des neuf cases">${tiles}</ul><p class="status">Réservations pas encore ouvertes.</p></div>
</div></main></body></html>`, {
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' },
  })
}
