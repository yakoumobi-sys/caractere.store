// This script runs on the standalone /live HTML response, outside the storefront React tree.
export const bookingScript = String.raw`
(() => {
  "use strict";
  const api = new URL("/live", location.origin);
  const panel = document.querySelector("#booking");
  const body = document.querySelector("#booking-body");
  const heading = document.querySelector("#booking-title");
  const set = document.querySelector("#set");
  const clock = document.querySelector("#official-clock");
  const counter = document.querySelector("#site-visitors");
  let visitor = "", counted = false, clockSync = null;
  try {
    visitor = localStorage.getItem("caractere-live-visitor") || "";
    if (!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(visitor)) {
      const fresh = crypto.randomUUID();
      localStorage.setItem("caractere-live-visitor", fresh);
      visitor = fresh;
    }
  } catch { visitor = ""; }
  const status = document.querySelector("#booking-status");
  const notice = document.querySelector("#booking-notice");
  const spots = Array.from(document.querySelectorAll("button[data-zone]"));
  const fileTypes = ["image/png", "image/jpeg", "image/webp"];
  const formats = new Intl.NumberFormat("fr-DZ");
  const money = amount => formats.format(amount) + " DA";
  const minimumPay = 1000;
  const el = (tag, text, cls) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  };
  function visualUrl(src, zone) {
    if (typeof src !== "string") return null;
    try {
      const u = new URL(src, location.origin);
      if (u.origin !== location.origin || !["/api/poses",api.pathname].includes(u.pathname)
        || u.searchParams.get("image") !== "display" || Number(u.searchParams.get("zone")) !== zone
        || !u.searchParams.get("id")) return null;
      if (!/^[a-f0-9-]{36}$/.test(u.searchParams.get("id"))) return null;
      const target = new URL(api, location.origin);
      for (const k of ["image","zone","id"]) target.searchParams.set(k,u.searchParams.get(k));
      return target.href;
    } catch { return null; }
  }
  function appendField(form, label, options) {
    const group = el("label", label), input = el("input");
    Object.assign(input, options);
    group.append(input); form.append(group);
    return input;
  }
  function actionButton(parent, text, fn, cls = "commit") {
    const button = el("button", text, cls);
    button.type = "button"; button.disabled = processing;
    button.addEventListener("click", fn);
    parent.append(button);
    return button;
  }
  async function request(method, form) {
    const endpoint = new URL(api);
    endpoint.searchParams.set(method === "GET" ? "etat" : "reserve", "1");
    if (method === "GET") endpoint.searchParams.set("edition","2");
    if (method === "GET" && visitor && !counted) endpoint.searchParams.set("visiteur",visitor);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    try {
      const response = await fetch(endpoint, {method, body:form, credentials:"same-origin", cache:"no-store",signal:controller.signal});
      let value;
      try { value = await response.json(); } catch {}
      if (!response.ok) throw Error(typeof value?.error === "string" ? value.error : "Service indisponible. Réessaie dans un instant.");
      return value;
    } finally { clearTimeout(timeout); }
  }
  function fileSizeOK(file) { return !file || fileTypes.includes(file.type) && file.size > 0 && file.size <= 2000000; }
  function whatsappLink(src) {
    if (typeof src !== "string") return null;
    try {
      const url = new URL(src);
      if (url.origin !== "https://wa.me" || url.username || url.password || url.hash ||
          !/^\/[1-9][0-9]{7,14}$/.test(url.pathname) ||
          [...url.searchParams.keys()].some(key => key !== "text")) return null;
      return url.href;
    } catch { return null; }
  }
  const $ = s => document.querySelector(s);
  const premium = $("#premium-cta");
  const guide = $("#guide");
  const signal = $("#signal");
  const roster = $("#live-brand-list");
  const mine = $("#my-bids");
  const motion = $("#motion");
  const nameOf = i => spots[i].dataset.name;
  const idOf = i => String(i + 1).padStart(2,"0");
  const orderFor = i => model?.orders?.filter(o => o.zone === i) || [];
  const stamp = t => typeof t === "number" ? t : Date.parse(t);
  const now = () => clockSync ? clockSync.now + performance.now() - clockSync.observed : Date.now();
  const ended = () => Boolean(model?.finish || (clockSync?.end > 0 && now() >= clockSync.end));
  const canBid = () => model?.open && !offline && !ended();
  const safeName = t => typeof t === "string" ? t.replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g,"").trim().slice(0,120) : "";
  const inform = (msg="",good=false) => {
    notice.textContent = msg;
    notice.dataset.good = String(good);
  };
  let model, selected = -1, processing = false, polling = false, offline = false;
  let generation = 0, previewUrl = "", currentKey = "", savedId = "", showForm = false;
  const tones = new Map();
  const rows = spots.slice(0,9).map((spot,i) => {
    const li = el("li"), row = el("button",null,"brand");
    const info = el("span",null,"brand-info");
    info.append(el("span", nameOf(i), "brand-name"), el("span", null, "brand-live"), el("strong","—","brand-quote"));
    row.append(el("span",idOf(i),"index"),el("span",null,"mini-logo"),info,$("#next-icon").content.cloneNode(true));
    row.type = "button";
    row.disabled = true;
    row.addEventListener("click",()=>choose(i));
    li.append(row);
    roster.append(li);
    for (const [a,b] of [[spot,row],[row,spot]]) {
      a.addEventListener("pointerenter",e=>{ if(e.pointerType==="mouse" && !a.disabled)b.classList.add("hot"); });
      a.addEventListener("pointerleave",()=>b.classList.remove("hot"));
      a.addEventListener("focus",()=>b.classList.add("hot"));
      a.addEventListener("blur",()=>b.classList.remove("hot"));
    }
    return row;
  });
  function timer() {
    const remaining = clockSync?.end ? Math.max(0,Math.ceil((clockSync.end-now())/1000)) : null;
    clock.parentElement.hidden = remaining === null || offline;
    if (remaining !== null) clock.textContent = [Math.floor(remaining/3600),Math.floor(remaining/60)%60,remaining%60].map(x=>String(x).padStart(2,"0")).join(":");
    if (remaining === 0 && model?.open && !offline && signal.textContent !== "Terminé") refreshView();
    for(const target of body.querySelectorAll("[data-expires]")) {
      const seconds = Math.max(0,Math.ceil((Number(target.dataset.expires)-now())/1000));
      target.textContent = String(Math.floor(seconds/60)).padStart(2,"0")+":"+String(seconds%60).padStart(2,"0");
      if(!seconds) {
        const instructions = target.closest("details");
        instructions.querySelector(".transfer").hidden = true;
        instructions.querySelector(".expired").hidden = false;
      }
    }
  }
  function logoTone(img) {
    if (tones.has(img.src)) return tones.get(img.src);
    try {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 24;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img,0,0,24,24);
      const pixels = ctx.getImageData(0,0,24,24).data;
      let sum=0, n=0;
      for(let i=0;i<pixels.length;i+=4){
        if(pixels[i+3]<100) continue;
        n++;sum+=.21*pixels[i]+.72*pixels[i+1]+.07*pixels[i+2];
      }
      const tone = n>540 || !n ? "" : sum/n>160 ? "dark" : sum/n<100 ? "light" : "";
      if(tones.size>40) tones.clear();
      tones.set(img.src,tone);
      return tone;
    } catch { return ""; }
  }
  function artwork(box, mark, i, small=false) {
    const {src,words,look} = mark;
    const key = JSON.stringify(mark);
    if (box.dataset.key === key) return;
    box.dataset.key = key;
    box.className = small ? "mini-logo" : "visual" + (src || words || look ? " displayed" : "");
    box.replaceChildren();
    delete box.dataset.featured;
    if (look) {
      if (look==="schweppes") box.classList.add(look);
      else box.dataset.featured = look;
      return;
    }
    const fallback = () => {
      if (box.dataset.key !== key) return;
      box.dir = "auto";
      box.textContent = words ? small ? Array.from(words)[0] : words : small ? "+" : String(i+1);
    };
    if (!src) return fallback();
    const image = el("img");
    image.alt = "";
    image.onload = () => {
      if (box.dataset.key !== key) return;
      const tone = logoTone(image);
      if (tone) box.classList.add(tone);
    };
    image.onerror = () => {
      if (box.dataset.key !== key) return;
      fallback(); delete box.dataset.key;
    };
    image.src = src;
    box.append(image);
  }
  function refreshView() {
    const active = canBid();
    const paused = model?.mode === "paused";
    signal.dataset.state = active && !paused ? "live" : "off";
    signal.textContent = offline ? "Hors ligne" : !model ? "Connexion" : ended() ? "Terminé" :
      paused ? "Pause" : active ? "Live" : "Fermé";
    status.textContent = offline ? "Reconnexion en cours. Les enchères sont suspendues sur cet appareil." :
      !model ? "Chargement des enchères…" : ended() ? "Les enchères sont terminées." :
      !model.open ? "Les enchères sont fermées pour le moment." :
      paused ? "Diffusion en pause. Les passages reprendront avec le live." : "";
    counter.textContent = !offline && Number.isSafeInteger(model?.visitors) ? formats.format(model.visitors) : "—";
    let styling = false;
    const rates = [];
    for (const [i,spot] of spots.entries()) {
      const q = model?.spots?.[i], visual = model?.visuals?.[i];
      const own = orderFor(i);
      const styled = isSchweppesLook(i,model,visual);
      const featured = styled ? featuredZones[i] : null;
      const words = styled ? featured?.name || "Schweppes" : safeName(visual?.text);
      const src = styled ? null : visualUrl(visual?.src,i);
      const mark = {src,words,look:styled ? featured?.key || "schweppes" : ""};
      const available = active && q;
      const disabled = !available && !own.length;
      const price = available ? money(q.price) : "—";
      const label = ["Case "+(i+1), nameOf(i), words, available ? "Prochaine enchère "+price : "", q?.blocked ? "File d’attente" : "",own.length ? "Mon enchère" : ""].filter(Boolean).join(", ");
      spot.disabled = disabled;
      spot.setAttribute("aria-label",label);
      if (i===9) {
        paintSet(set,src || "",words);
        $("#scene-label").textContent = words || src ? "10 · "+(words || "Fond animé") : "10 · Fond démo";
        premium.disabled = disabled;
        premium.querySelector("span").textContent = own.length ? "Voir mon enchère" :
          !active ? ended() ? "Enchères terminées" : !model || offline ? "Actualisation…" : "Enchères fermées" :
          !q ? "Fond indisponible" : q.blocked ? "Voir la file" : q.price>=minimumPay && !model.transfers ? "Virements en pause" : "Enchérir sur le fond";
        const tag = premium.querySelector("strong");
        tag.textContent = price; tag.hidden = !available || Boolean(own.length);
        continue;
      }
      styling ||= styled;
      const row = rows[i];
      row.disabled = disabled;
      row.setAttribute("aria-label",label);
      row.title = label;
      const brand = row.querySelector(".brand-live");
      brand.dir="auto"; brand.textContent = words || (src ? "Logo en direct" : "");
      brand.hidden=!brand.textContent;
      row.querySelector(".brand-quote").textContent = own.length ? "Mon enchère" : (q?.blocked && available ? "File · " : "") + price;
      artwork(spot.querySelector(".visual"),mark,i);
      artwork(row.querySelector(".mini-logo"),mark,i,true);
      if (available && !q.blocked && (model.transfers || q.price < minimumPay)) rates.push(q.price);
    }
    $("#schweppes-look-label").hidden = !styling;
    $("#jump-cases").hidden = !rates.length;
    $("#jump-cases").textContent = rates.length ? "Tenue dès "+money(Math.min(...rates)) : "";
    $("#starting-price").textContent = rates.length ? "Dès "+money(Math.min(...rates)) : "";
    $("#slot-hint").textContent = active ? "Touche une case pour enchérir, même si un logo est déjà visible." : "Les marques affichées sur le mannequin";
    const orders = model?.orders || [];
    const myKey = JSON.stringify(orders.map(o=>[o.zone,o.state,o.id]));
    if (mine.dataset.key !== myKey) {
      mine.dataset.key = myKey;
      mine.hidden = !orders.length;
      mine.replaceChildren();
      for(const zone of new Set(orders.map(o=>o.zone))) {
        if (!spots[zone]) continue;
        const waiting = orders.some(o=>o.zone===zone && o.state==="transfer");
        actionButton(mine,(waiting ? "Payer" : "Suivre")+" · "+nameOf(zone),()=>choose(zone),"my-action");
      }
    }
    if (selected>=0 && !processing) show();
  }
  async function refresh() {
    if (polling || processing) return;
    const token = ++generation;
    polling = true;
    try {
      const next = await request("GET");
      if (token!==generation) return;
      if (!Array.isArray(next?.spots) || ![9,10].includes(next.spots.length) ||
        next.spots.some(q=>!Number.isSafeInteger(q?.price) || q.price<1)) throw Error();
      model = next;
      if (model.counted===true) counted = true;
      const end = stamp(next.end), at = stamp(next.now);
      clockSync = Number.isFinite(at) ? {end:Number.isFinite(end)?end:0,now:at,observed:performance.now()} : null;
      offline = false;
    } catch {
      if(token!==generation) return;
      offline = true;
    } finally {
      if(token===generation) {
        polling = false;
        refreshView();
        timer();
      }
    }
  }
  let previewGeneration = 0;
  function dropPreview() {
    previewGeneration++;
    previewUrl="";
  }
  function choose(i) {
    if (processing || spots[i].disabled || panel.open) return;
    selected = i;
    savedId = ""; showForm = false; currentKey = "";
    inform();
    heading.textContent = "Case "+idOf(i)+" · "+nameOf(i);
    show();
    panel.showModal(); panel.scrollTop=0;
    heading.focus({preventScroll:true});
  }
  function dismiss() {
    selected = -1; dropPreview(); body.replaceChildren(); inform();
    spots.concat(rows).forEach(b=>b.classList.remove("hot"));
  }
  async function act(action, form) {
    if (processing || selected<0 || offline || (action==="reserve" && !canBid())) return;
    processing = true; generation++; polling=false;
    const i=selected;
    const enabled=Array.from(panel.querySelectorAll("button:enabled,input:enabled"));
    enabled.forEach(b=>b.disabled=true);
    panel.setAttribute("aria-busy","true");
    inform("Enregistrement en cours…",true);
    form.set("action",action);
    form.set("zone",String(i));
    let result, error;
    try {
      result = await request("POST",form);
      if(!result?.saved) throw new TypeError();
    } catch (e) { error = e; }
    processing = false;
    panel.removeAttribute("aria-busy");
    enabled.forEach(b=>b.disabled=false);
    if (error) {
      await refresh();
      if (selected!==i || processing) return;
      inform(error.name==="AbortError" || error instanceof TypeError ?
        "Connexion interrompue. Vérifie tes enchères avant de réessayer. Ne paie pas deux fois." : error.message);
      return;
    }
    if (action==="reserve") { savedId=result.savedOrderId; showForm=false; dropPreview(); }
    // Nine-case acknowledgements do not include the backdrop quote.
    const updated = [...model.spots];
    result.spots?.forEach((q,j)=>{updated[j]=q;});
    model={...model,spots:updated,orders:result.orders,account:result.account,balance:result.balance,payableBalance:result.payableBalance};
    currentKey="";
    inform();
    refreshView(); timer();
    if(action==="join" || action==="leave") inform(action==="join" ? "Tu as rejoint la file." : "Tu as quitté la file.",true);
    heading.focus({preventScroll:true}); panel.scrollTop=0;
    void refresh();
  }
  function orderStatus(order,open) {
    if(order.state!=="transfer"){
      const msg=order.state==="review" ? "Reçu en cours de vérification. Ne fais pas de second virement." :
        order.state==="printing" ? "Ton visuel est en préparation." :
        (order.position>1 ? "Position "+order.position+" dans la file. " : "Enchère enregistrée. ")+"Ton passage durera au moins 60 secondes.";
      body.append(el("p",msg,"order"));
      return;
    }
    const details = el("details");
    details.open = open;
    details.append(el("summary","Virement de "+money(order.amount)));
    body.append(details);
    const link = whatsappLink(order.whatsappUrl);
    if(!model.transfers || !link || !/^[0-9]{20}$/.test(order.rip || "") || !/^[A-Z0-9-]{4,60}$/i.test(order.reference || "") || !Number.isFinite(order.expires)){
      details.append(el("p","Virement indisponible. N’envoie aucun paiement."));
      return;
    }
    const section = el("div",null,"transfer"), deadline=el("strong");
    deadline.dataset.expires=String(order.expires);
    const instruction=el("p","Temps restant pour envoyer ton reçu · ");
    instruction.append(deadline);
    section.append(instruction,el("h3","1. Vire "+money(order.amount)+" sur BaridiMob"));
    if(order.amount>order.charge) section.append(el("p","Dont "+money(order.amount-order.charge)+" de solde dû."));
    if(order.beneficiary) section.append(el("p","Bénéficiaire · "+order.beneficiary));
    const rip=el("div",null,"rip");
    rip.append(el("strong",order.rip));
    const copy=actionButton(rip,"Copier le RIP",async()=>{
      try { await navigator.clipboard.writeText(order.rip);copy.textContent="RIP copié"; }
      catch { inform("Appuie longuement sur le RIP pour le copier."); }
    },"copy");
    section.append(rip,el("h3","2. Envoie le reçu sur WhatsApp"),el("p","Joins la capture du reçu au message et garde la référence "+order.reference+"."));
    const whatsapp=el("a","Envoyer le reçu sur WhatsApp","primary");
    whatsapp.href=link;
    whatsapp.target="_blank";
    whatsapp.rel="noopener noreferrer";
    section.append(whatsapp,el("h3","3. Confirme l’envoi ici"),el("p","La régie vérifie ton paiement avant de diffuser ton visuel."));
    actionButton(section,"J’ai envoyé mon reçu",()=>{
      if (now()>=order.expires) { timer(); return; }
      const form=new FormData();
      form.set("id",order.id);
      void act("proofSent",form);
    },"secondary");
    const expired=el("p","Réservation expirée. Si tu as payé, contacte la régie avant tout autre virement.","expired");
    expired.hidden=true;
    details.append(section,expired);
  }
  function show() {
    if (selected<0 || processing) return;
    const i=selected,q=model?.spots?.[i],orders=orderFor(i);
    const transfer=orders.filter(o=>o.state==="transfer").at(-1);
    const key=JSON.stringify([i,offline,canBid(),!!q,model?.transfers,model?.account,q?.blocked,q?.myPosition,q?.blocked?q.waiting:0,
      orders.map(o=>[o.id,o.state,o.amount,o.position,o.expires,o.rip,o.whatsappUrl,o.reference]),savedId,showForm]);
    if (key===currentKey) {
      if(body.querySelector("form")) updateQuote();
      return;
    }
    const previousTransfer=body.querySelector("[data-expires]");
    const expired=previousTransfer && now()>=Number(previousTransfer.dataset.expires);
    currentKey=key;
    // Preserve the file and fields across a network interruption or a price change.
    if (offline && body.querySelector("form")){
      updateQuote(); return;
    }
    const draft=body.querySelector("form");
    if (draft && !offline && canBid() && q && !q.blocked && (!orders.length || showForm) && (!savedId || showForm)){
      updateQuote(); return;
    }
    body.replaceChildren();
    if(offline){
      body.append(el("p","Connexion interrompue. Attends la mise à jour avant tout paiement."));
      actionButton(body,"Actualiser",()=>void refresh(),"secondary"); return;
    }
    if (orders.length && !showForm) {
      orders.forEach(o=>orderStatus(o,transfer?.id===o.id));
      if(!transfer) actionButton(body,"Voir le live",()=>{location.href="/live/direct";},"secondary");
      if(canBid() && q && !transfer) actionButton(body,"Nouvelle enchère · "+money(q.price),()=>{
        showForm=true; savedId=""; currentKey=""; inform(); show();
      },"secondary");
      timer();
      return;
    }
    if(savedId || expired) {
      const played=model.played?.find(p=>p.id===savedId);
      const msg=played ? played.showing ? "Ton enchère est passée à l’écran." : "Ton passage a été enregistré." :
        (expired ? "Le délai de paiement est écoulé. " : "La réservation n’est plus en attente. ")+
        "Si tu as déjà payé, contacte la régie avant tout autre virement.";
      body.append(el("p",msg,"order"));
      actionButton(body,"Voir le live",()=>{location.href="/live/direct";},"primary");
      return;
    }
    if(!canBid() || !q) {
      body.append(el("p",ended() ? "Les enchères sont terminées." : "Emplacement indisponible pour le moment."));
      return;
    }
    if (q.blocked) {
      body.append(el("p","Prochaine enchère · "+money(q.price)));
      if (q.myPosition>0) {
        body.append(el("p","Tu es en position "+q.myPosition+" dans la file."));
        actionButton(body,"Quitter la file",()=>void act("leave",new FormData()),"secondary");
      } else {
        body.append(el("p","Cette case est momentanément bloquée. Rejoins la file pour attendre ton tour sans payer."));
        actionButton(body,"Rejoindre la file",()=>void act("join",new FormData()),"primary");
      }
      return;
    }
    if (q.myPosition>0) body.append(el("p","C’est ton tour. Tu peux enchérir.","order"));
    if (q.price>=minimumPay && !model.transfers){
      body.append(el("p","Virements indisponibles. N’envoie aucun paiement."));return;
    }
    renderForm(i);
  }
  let updateQuote = () => {};
  function renderForm(i) {
    dropPreview();
    const quote=el("div",null,"quote"), price=el("strong");
    quote.append(price,el("span","60 s minimum"));
    const dim=el("p",spots[i].dataset.dim);
    const note=el("p","","bill");
    const preview=el("div",null,"try-on");
    preview.hidden=true;
    const form=el("form");
    body.append(quote,dim,note,preview,form);
    const line=el("div",null,"file-row"), label=el("label",null,"upload");
    const sample=el("span",null,"sample"), copy=el("span"), title=el("span","Ajouter mon logo");
    const logo=el("input");
    Object.assign(logo,{name:"logo",type:"file",accept:fileTypes.join(",")});
    sample.append($("#upload-icon").content.cloneNode(true));
    copy.append(title,el("small","PNG, JPG ou WebP · 2 Mo max."));
    label.append(sample,copy,logo);
    line.append(label);
    const remove=actionButton(line,"Retirer",()=>{logo.value="";changeFile();},"remove");
    remove.hidden=true;
    form.append(line);
    const textLabel=el("label"), textTitle=el("span","Ou écris le nom de ta marque");
    const words=el("input");
    Object.assign(words,{name:"text",maxLength:40,placeholder:"Nom à afficher en direct",dir:"auto"});
    textLabel.append(textTitle,words);
    form.append(textLabel);
    const contact=el("fieldset");
    const who=[
      appendField(contact,"Ton nom",{name:"name",autocomplete:"name",minLength:2,maxLength:80,placeholder:"Prénom et nom"}),
      appendField(contact,"Ton e-mail",{name:"email",type:"email",autocomplete:"email",maxLength:160,placeholder:"nom@exemple.dz"}),
      appendField(contact,"Ton téléphone",{name:"phone",type:"tel",autocomplete:"tel",maxLength:20,placeholder:"05 00 00 00 00"})
    ];
    form.append(contact);
    const instructions=el("small"), action=el("button",null,"primary");
    action.type="submit";
    form.append(instructions,action);
    let lastQuote="", fileReady=true, changed=false;
    function getQuote() {
      const q=model.spots[i];
      const wire=q.price>=minimumPay;
      const cost=q.price>=(model.deferredStartsAt??500) ? q.price : 0;
      const balance=wire ? (model.payableBalance??model.balance??0) : 0;
      const due=cost+balance;
      return {price:q.price,wire,cost,balance,due,revision:model.tariffRevision};
    }
    updateQuote=()=>{
      if (offline || !canBid() || !model.spots[i]){
        action.disabled=true;action.textContent=offline ? "Reconnexion…" : "Enchères indisponibles";
        return;
      }
      const current=getQuote();
      const key=JSON.stringify(current);
      const {wire,cost,balance,due}=current;
      if (lastQuote && lastQuote!==key) {
        changed=true;inform("Le montant a changé. Vérifie le nouveau total avant de confirmer.");
      }
      lastQuote=key;
      price.textContent=money(current.price);
      note.textContent=wire ? "Virement BaridiMob de "+money(due)+(balance?", dont "+money(balance)+" de solde dû.":".") :
        cost ? money(cost)+" ajoutés à ton solde, à régler au prochain virement." : "Cette enchère est offerte. Rien à payer.";
      instructions.textContent=wire ? "Après confirmation, tu as 10 min pour envoyer le reçu sur WhatsApp et confirmer l’envoi ici." :
        "Ton logo ou ton texte sera visible en public à ton tour.";
      contact.hidden=current.price<5 || model.account;
      who.forEach(input=>{input.required=!contact.hidden; input.disabled=contact.hidden;});
      action.disabled=!fileReady || (wire && !model.transfers);
      action.textContent=wire && !model.transfers ? "Virements indisponibles" : !fileReady ? "Vérification du logo…" :
        changed ? "Vérifier le nouveau prix · "+money(due || current.price) :
        !cost ? "Confirmer mon enchère offerte" : "Confirmer mon enchère · "+money(due);
    };
    function drawPreview() {
      const text=words.value.trim();
      preview.hidden=!previewUrl && !text;
      if (preview.hidden) return;
      let stage=preview.querySelector(".scene");
      if(!stage) {
        stage=el("div",null,"scene");
        stage.setAttribute("aria-hidden","true");
        if(i===9)stage.append(set.querySelector(".billboard").cloneNode(true));
        const cast=$("#mannequin").cloneNode(true);
        cast.removeAttribute("id");
        cast.inert=true;
        for (const button of cast.querySelectorAll(".spot")) {
          button.disabled=true;
          button.classList.remove("hot");
          button.removeAttribute("data-zone");
        }
        if(i!==9){
          const focus=cast.querySelectorAll(".spot")[i];
          focus.classList.add("chosen");
          cast.classList.add("detail");
          cast.style.setProperty("--x","-"+focus.style.left);
          cast.style.setProperty("--y","-"+focus.style.top);
        }
        stage.append(cast);
        preview.append(stage,el("span","Aperçu privé","preview-label"));
      }
      if (i===9) paintSet(stage,previewUrl,text);
      else artwork(stage.querySelector(".chosen .visual"),{src:previewUrl,words:text,look:""},i);
    }
    function changeFile() {
      dropPreview();
      const file=logo.files[0];
      inform();
      if(file && !fileSizeOK(file)){
        logo.value="";inform("Choisis un JPG, PNG ou WebP de 2 Mo maximum.");
      }
      const valid=logo.files[0];
      sample.replaceChildren();
      title.textContent=valid ? "Changer de logo" : "Ajouter mon logo";
      textTitle.textContent=valid ? "Nom de ta marque (facultatif)" : "Ou écris le nom de ta marque";
      remove.hidden=!valid;
      fileReady=!valid;
      if(valid){
        const token = previewGeneration;
        const current = () => token === previewGeneration && form.isConnected;
        const badImage = () => {
          if (!current()) return;
          logo.value="";changeFile();inform("Le logo est illisible. Choisis une autre image.");
        };
        // The production policy permits local data previews but disallows blob: images.
        // Keep the original File in the input for the validated multipart upload.
        sample.style.background="";
        drawPreview();
        const reader = new FileReader();
        reader.onerror = badImage;
        reader.onload = () => {
          if (!current()) return;
          const src = reader.result;
          if (typeof src !== "string" || !src.startsWith("data:"+valid.type+";base64,")) return badImage();
          const image=el("img");
          image.alt="";
          image.onerror=badImage;
          image.onload=()=>{
            if (!current()) return;
            previewUrl=src;
            fileReady=true;
            sample.style.background=logoTone(image)==="dark"?"#15151e":"";
            drawPreview();updateQuote();
          };
          sample.append(image);
          image.src=src;
        };
        try { reader.readAsDataURL(valid); } catch { badImage(); }
      } else {
        sample.style.background="";
        sample.append($("#upload-icon").content.cloneNode(true));drawPreview();
      }
      updateQuote();
    }
    logo.addEventListener("change",changeFile);
    words.addEventListener("input",()=>{words.setCustomValidity("");drawPreview();});
    words.addEventListener("change",()=>{words.value=words.value.trim();});
    form.addEventListener("submit",e=>{
      e.preventDefault();
      if(processing || !fileReady || !canBid() || selected!==i || !form.isConnected) return;
      const offer=getQuote();
      if(lastQuote!==JSON.stringify(offer)){ updateQuote(); return; }
      if(changed){ changed=false;inform();updateQuote();return; }
      if(!logo.files[0] && !words.value.trim()){
        inform("Ajoute ton logo ou écris le nom de ta marque.");words.focus();return;
      }
      if(!fileSizeOK(logo.files[0]))return inform("Choisis un PNG, JPG ou WebP de 2 Mo maximum.");
      if(!contact.hidden){
        const phone=who[2].value.trim().replace(/[\s.-]/g,"").replace(/^(?:\+213|00213)0?/,"0");
        if(who[0].value.trim().length<2){inform("Indique ton nom.");who[0].focus();return;}
        if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(who[1].value.trim())){inform("Vérifie ton adresse e-mail.");who[1].focus();return;}
        if(!/^0[567]\d{8}$/.test(phone)){inform("Indique un numéro algérien qui commence par 05, 06 ou 07.");who[2].focus();return;}
      }
      const formData=new FormData(form);
      formData.set("price",String(offer.price));
      formData.set("due",String(offer.due));
      formData.set("minutes","1");
      if(offer.revision)formData.set("tariffRevision",offer.revision);
      void act("reserve",formData);
    });
    updateQuote();
  }
  spots.forEach((spot,i)=>spot.addEventListener("click",()=>choose(i)));
  premium.addEventListener("click",()=>choose(9));
  for(const dialog of [guide,panel]){
    dialog.querySelector(".close").onclick=()=>{if(!processing)dialog.close();};
    dialog.addEventListener("cancel",e=>{if(processing)e.preventDefault();});
    dialog.addEventListener("click",e=>{
      const r=dialog.getBoundingClientRect();
      if(!processing && e.target===dialog && (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)) dialog.close();
    });
  }
  panel.addEventListener("close",dismiss);
  document.querySelectorAll("[data-help]").forEach(b=>b.onclick=()=>{guide.showModal(); guide.scrollTop=0;});
  guide.querySelector(".dismiss").onclick=()=>{guide.close();premium.scrollIntoView({block:"center"});premium.focus({preventScroll:true});};
  motion.onclick=()=>{
    const freeze=document.body.classList.toggle("freeze");
    motion.setAttribute("aria-pressed",String(freeze));
    motion.setAttribute("aria-label",freeze ? "Reprendre l’animation" : "Mettre l’animation en pause");
  };
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)void refresh();});
  window.addEventListener("online",()=>void refresh());
  setInterval(()=>{if(!document.hidden)void refresh();},4000);
  setInterval(timer,500);
  void refresh();
})();
`
