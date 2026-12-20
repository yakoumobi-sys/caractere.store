// Used by the reservation page and by the independent OBS screen.
export const liveMomentCSS = String.raw`
.live-moment[hidden]{display:none!important}
.live-moment{position:absolute;z-index:8;pointer-events:none;left:50%;top:14%;transform:translateX(-50%);width:max-content;max-width:min(90%,27rem);display:grid;gap:.26em;padding:.78em 1.25em;border-radius:.8em;background:#19152d;color:white;box-shadow:0 .4em 1.6em #21185066;border:1px solid #ddaaff;text-align:center;font:800 clamp(.82rem,3vw,1.2rem)/1.14 system-ui,sans-serif;overflow-wrap:anywhere}
.live-moment.show{animation:live-moment-in .52s cubic-bezier(.18,.9,.28,1.12) both}
.live-moment small{font-size:.75em;color:#efd2ff;text-transform:uppercase;letter-spacing:.11em}
.live-moment strong{font-size:1.22em}
@keyframes live-moment-in{from{opacity:0;transform:translate(-50%,11px) scale(.92)}to{opacity:1;transform:translate(-50%,0) scale(1)}}
@media(prefers-reduced-motion:reduce){.live-moment.show{animation:none}}
`

export const liveMomentMarkup = String.raw`
<div class="live-moment" role="status" aria-live="polite" aria-atomic="true" hidden></div>
`

export const liveMomentScript = String.raw`
function liveStamp(value) {
  if (typeof value === "number") return value > 0 && Number.isFinite(value) ? value : NaN;
  if (typeof value !== "string" || !value) return NaN;
  return Date.parse(value);
}
function liveClock(data, observed = performance.now()) {
  const start = liveStamp(data?.start), at = liveStamp(data?.now);
  if (!Number.isFinite(at)) return null;
  const end = liveStamp(data.end), finish = liveStamp(data.finish);
  return {start, end, finish: Number.isFinite(finish) ? finish : data.finish ? at : NaN, now: at, observed};
}
function liveElapsed(sync, now) {
  if (!sync || !Number.isFinite(sync.start) || now < sync.start) return null;
  const total = Math.max(0, Math.floor((Math.min(now, sync.finish || Infinity, sync.end || Infinity) - sync.start) / 1000));
  return [Math.floor(total / 3600), Math.floor(total / 60) % 60, total % 60].map(value => String(value).padStart(2, "0")).join(":");
}
function liveAcceptance(banner) {
  let initialized = false, acceptedFeed = false, timer = 0;
  const seen = new Set(), pending = [];
  function showNext() {
    if (!pending.length) {
      timer = 0;
      banner.hidden = true;
      banner.replaceChildren();
      return;
    }
    const {brand, zone} = pending.shift();
    const label = document.createElement("small"), title = document.createElement("strong");
    label.textContent = "Nouvelle marque acceptée · " + (zone === 9 ? "Fond animé" : "Case " + (zone + 1));
    title.textContent = brand;
    title.dir = "auto";
    banner.classList.remove("show");
    banner.hidden = false;
    banner.replaceChildren(label, title);
    void banner.offsetWidth;
    banner.classList.add("show");
    timer = setTimeout(showNext, 3200);
  }
  return data => {
    const nextFeed = Array.isArray(data?.accepted);
    // Never replay old announcements after an upgrade, or regress to the legacy feed.
    if (!nextFeed && acceptedFeed) return;
    const rows = nextFeed ? data.accepted : data?.recent;
    if (!Array.isArray(rows)) return;
    const announce = initialized && nextFeed === acceptedFeed;
    initialized = true;
    acceptedFeed = nextFeed;
    for (const row of rows.slice(0, 30).reverse()) {
      const {zone, time, brand} = row || {};
      if (!Number.isInteger(zone) || zone < 0 || zone > 9 || !Number.isSafeInteger(time) || time <= 0 ||
          typeof brand !== "string" || !brand.trim() || brand === "Visuel masqué") continue;
      const key = typeof row.id === "string" ? row.id : JSON.stringify([zone, time, row.price, brand]);
      if (seen.has(key)) continue;
      seen.add(key);
      if (announce && pending.length < 30) pending.push({zone, brand: brand.slice(0, 90)});
    }
    while (seen.size > 90) seen.delete(seen.values().next().value);
    if (!timer && pending.length) showNext();
  };
}
`
