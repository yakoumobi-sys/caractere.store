export const auctionCSS = `
*{box-sizing:border-box}
[hidden]{display:none!important}
:root{--ink:#12142a;--muted:#555d73;--blue:#323edf;--line:#dee1ee;--mist:#f3f5fc;--content:1140px;color-scheme:light}
html{scroll-padding-top:12px;-webkit-text-size-adjust:100%;scrollbar-gutter:stable}
body{margin:0;color:var(--ink);background:#fff;font:400 16px/1.45 -apple-system,BlinkMacSystemFont,"Helvetica Neue",Arial,sans-serif;-webkit-font-smoothing:antialiased}
body:has(dialog[open]){overflow:hidden}
h1,h2,h3,p,ul,ol,dl,dd,fieldset{margin:0;padding:0}
button,input,a{font:inherit;color:inherit}
button,a{-webkit-tap-highlight-color:transparent;touch-action:manipulation;cursor:pointer}
button{border:0;padding:0;background:none}
button:disabled{cursor:default}
a{text-decoration:none}
svg{flex:none;display:block}
:focus-visible{outline:3px solid #4d52fc;outline-offset:3px}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.mast{border-bottom:1px solid var(--line)}
nav,main{width:min(var(--content),calc(100% - 64px));margin:auto}
nav,.wordmark,.help,.direct,.line,.ribbon,.primary,.how,.ticker,.ticker>span,.credits,.credits>span,.sheet-head,.quote,.bill,.upload,.pay-row,#my-bids,.order,.secondary{display:flex;align-items:center}
nav{height:74px;gap:24px}
.wordmark{white-space:nowrap;margin-right:auto;font-size:25px;font-weight:900;letter-spacing:-.07em;line-height:1}
.wordmark svg{color:var(--blue);margin-right:7px;width:30px}
.wordmark span{font-size:15px;font-weight:550;letter-spacing:-.03em;border-left:1px solid #c5c9da;padding:4px 0 4px 10px;margin-left:11px}
.help,.how{gap:7px;font-size:.94rem;font-weight:650;min-height:44px}
.help:hover,.how:hover{color:var(--blue)}
.direct{white-space:nowrap;flex:none;border:1px solid #d9dbe7;border-radius:32px;font-size:.96rem;font-weight:700;padding:0 18px;min-height:44px;gap:8px}
.direct svg{color:#ed2449}
.direct:hover,.secondary:hover,.close:hover{background:var(--mist)}
main{display:grid;grid-template-columns:minmax(0,1.14fr) minmax(0,1fr);grid-template-areas:"viewer intro" "viewer options";grid-template-rows:auto 1fr;align-items:start;column-gap:clamp(24px,4vw,64px);padding:clamp(20px,3vw,42px) 0 44px}
.intro{grid-area:intro}
h1{font-size:clamp(2.1rem,3.95vw,3.6rem);letter-spacing:-.065em;line-height:1.02;font-weight:850;text-wrap:balance}
.intro>p:first-of-type{margin-top:12px;font-size:1.075rem;color:var(--muted);max-width:32em;line-height:1.45;letter-spacing:-.018em}
.intro strong{color:var(--ink);font-weight:750}
#booking-status{font-size:.94rem;font-weight:600;color:#725000}
#booking-status:not(:empty),#my-bids{margin-top:.8rem}
#my-bids{gap:8px;flex-wrap:wrap}
#my-bids button{color:#1e319c;font-weight:700;min-height:42px;font-size:.9rem;background:#e9edff;border:1px solid #c3d0ff;border-radius:9px;padding:7px 12px}
.viewer{grid-area:viewer;position:sticky;top:16px;align-self:start;min-width:0}
#set{height:clamp(480px,min(80svh,61vw),810px);border-radius:24px}
#mannequin{z-index:1}
#mannequin>img{pointer-events:auto}
.spot{position:absolute;display:grid;place-items:center;transform:translate(-50%,-50%);border-radius:5px;color:#fff;line-height:1;font-weight:700}
.spot:before{position:absolute;content:"";width:max(110%,38px);height:max(105%,38px);border-radius:8px}
.spot:focus-visible,.spot.hot{outline:2px solid white;outline-offset:3px;box-shadow:0 0 0 6px var(--blue);z-index:2}
.spot .visual{position:absolute;inset:0;display:grid;place-items:center;font-size:3.4cqw;border:1px dashed #fffc;border-radius:12%;pointer-events:none;background:#24252d77;overflow-wrap:anywhere}
.visual.displayed{border:none;background:none;font-size:2.15cqw;line-height:1.05;overflow:hidden;grid-template:minmax(0,1fr)/minmax(0,1fr);border-radius:0}
.visual img,.mini-logo img,.sample img{width:100%;height:100%;object-fit:contain;display:block}
.visual.schweppes{inset:-10%;background:var(--logo) center/contain no-repeat}
.visual[data-featured]{background:var(--featured-logo) center/contain no-repeat}
.visual.light{background:white;border-radius:.55cqw}
.visual.dark{background:#151515;border-radius:.55cqw}
.backdrop-hit{position:absolute;inset:0;width:100%;height:100%;outline-offset:-5px}
.ticker,#motion,.watermark{position:absolute;z-index:2}
.ticker{top:16px;left:16px;gap:10px;padding:8px 12px;border-radius:30px;background:#111222e8;color:white;font-weight:700;font-size:.86rem;line-height:1.2;font-variant-numeric:tabular-nums;pointer-events:none}
#signal:before{content:"";background:#c5c8d7;border-radius:50%;margin-right:6px;width:8px;height:8px}
#signal[data-state=live]:before{background:#ff3553}
.clock{border-left:1px solid #ffffff55;padding-left:10px}
#motion,.close{display:grid;place-items:center;border-radius:50%;height:40px;width:40px;flex:none}
#motion{top:13px;right:14px;background:#ffffffed;box-shadow:0 1px 4px #26200016}
#motion[aria-pressed=false] svg:last-child,#motion[aria-pressed=true] svg:first-child{display:none}
#motion svg:first-child{stroke-width:3}
.watermark{bottom:14px;left:14px;color:white;background:#111222c9;font-size:.78rem;font-weight:650;line-height:1;padding:.55em .8em;border-radius:8px;pointer-events:none;max-width:44%;text-overflow:ellipsis;overflow:hidden;white-space:nowrap}
.credits{justify-content:space-between;font-size:.84rem;color:var(--muted);padding:10px 3px 0}
.credits>span{gap:4px}
.credits svg{margin-right:2px}
#jump-cases{display:none}
.options{grid-area:options;min-width:0}
.premium{padding:18px 20px 20px;margin-top:20px;border-radius:20px;background:linear-gradient(115deg,#eff1ff,#f6f7ff);border:1px solid #d1d6ff}
.line{gap:10px;flex-wrap:wrap}
h2{font-size:1.38rem;line-height:1.14;letter-spacing:-.045em;font-weight:780}
.num{display:grid;place-items:center;font-size:.9rem;background:var(--blue);color:white;font-weight:800;border-radius:8px;width:30px;height:30px}
.ribbon{background:#ffe08a;color:#473100;gap:5px;font-size:.81rem;line-height:1;font-weight:740;padding:6px 10px;border-radius:24px;margin-left:auto}
.premium>p,.roster p{margin:10px 0 15px;color:var(--muted);font-size:.97rem;letter-spacing:-.01em}
.premium>p{color:#383f60}
.primary,.secondary{width:100%;min-height:52px;justify-content:center;padding:12px 16px;border-radius:12px;gap:9px;font-size:1.03rem;font-weight:720;line-height:1.22;letter-spacing:-.02em}
.primary{color:white;background:var(--blue);box-shadow:0 2px 3px #2027bc16,inset 0 1px #ffffff26}
.primary:hover:not(:disabled){background:#212dbd}
.primary:active:not(:disabled){transform:translateY(1px)}
.primary:disabled{background:#636986;box-shadow:none}
#premium-cta strong{font-size:1.04em;border-left:1px solid #ffffff68;padding-left:14px;margin-left:6px;white-space:nowrap}
.secondary{border:1px solid #d6daeb;color:#1b29b4;background:white}
.roster{margin-top:24px}
.roster h2{font-size:1.26rem}
#starting-price{margin-left:auto;white-space:nowrap;color:#2633c1;font-weight:730;font-size:.94rem}
.roster p{margin:6px 0 9px;font-size:.92rem}
#live-brand-list{list-style:none;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:17px}
.brand{display:grid;width:100%;align-items:center;grid-template-columns:1.1rem 2.38rem minmax(0,1fr) 15px;gap:9px;min-height:66px;padding:8px 0;background:white;border-bottom:1px solid var(--line);text-align:left;line-height:1.25}
.brand:hover:not(:disabled),.brand.hot{color:#1c27b1;background:#f5f6ff}
.brand:disabled{color:var(--muted)}
.index{font-size:.8rem;color:#686e87;font-weight:650}
.mini-logo{width:100%;aspect-ratio:1;display:grid;place-items:center;grid-template:minmax(0,1fr)/minmax(0,1fr);border-radius:9px;overflow:hidden;background:#f3f4f8;font-weight:bold;font-size:1.18rem}
.mini-logo.schweppes{background:var(--logo) center/contain no-repeat}
.mini-logo[data-featured]{background:#fff var(--featured-logo) center/contain no-repeat}
.mini-logo img{border-radius:5px}
.mini-logo.dark{background:#1a1b25}
.brand-info{display:grid;gap:1px;min-width:0}
.brand-live{font-size:.775rem;color:#60667d;white-space:nowrap;text-overflow:ellipsis;overflow:hidden;text-align:left}
.brand-name{font-size:.92rem;font-weight:700;color:var(--ink);letter-spacing:-.01em}
.brand-quote{font-size:1rem;color:#2433bc;font-weight:750;letter-spacing:-.015em}
.brand svg{color:#6b7189}
.how{margin:14px auto 0;color:var(--blue)}
@media(hover:hover){.spot:not(:disabled):hover{outline:2px solid white;outline-offset:3px;box-shadow:0 0 0 6px var(--blue);z-index:2}}
dialog{padding:0;border:none;background:white;color:inherit;box-shadow:0 10px 75px #10122c33;width:min(500px,100%);max-width:100%;border-radius:24px;max-height:92vh;max-height:94dvh;overflow:auto;overscroll-behavior:contain}
dialog::backdrop{background:#0d102781;backdrop-filter:blur(4px)}
.sheet-head{position:sticky;top:0;z-index:5;padding:16px 22px 14px 24px;background:#fff;justify-content:space-between;border-bottom:1px solid var(--line);gap:10px}
.sheet-head h2{outline:none;font-size:1.42rem}
.close{background:#f3f4f9}
.sheet-body{padding:18px 24px max(24px,env(safe-area-inset-bottom));line-height:1.4;font-size:1rem}
.sheet-body p{color:#4a5169;font-size:.96rem}
.steps{list-style:none;counter-reset:instruction}
.steps li{position:relative;padding-left:42px;margin-bottom:17px}
.steps li:before{counter-increment:instruction;content:counter(instruction);position:absolute;top:-3px;left:0;display:grid;place-items:center;width:31px;height:31px;background:#e8ebff;color:#2330b5;border-radius:50%;font-weight:750}
.steps strong,h3{font-size:1.09rem;letter-spacing:-.025em}
.steps li p{margin-top:3px}
.fees{margin:8px 0 12px;font-size:.91rem}
.fees div{display:flex;justify-content:space-between;gap:12px;border-bottom:1px solid var(--line);padding:8px 0}
.fees dt{font-weight:720;white-space:nowrap}
.fees dd{text-align:right}
.dismiss{margin-top:20px}
.quote{justify-content:space-between;gap:10px;margin-bottom:6px}
.quote strong{font-size:1.6rem;letter-spacing:-.05em;line-height:1.1}
.quote span{font-size:.9rem;font-weight:660;color:#1a2a91}
#booking-body .bill{background:var(--mist);border-radius:10px;padding:10px 12px;margin:12px 0 14px;color:var(--ink);font-size:.93rem}
#booking-body .alert,#booking-notice:not(:empty){background:#fff1d9;color:#682801;padding:12px 16px;font-weight:600;font-size:.93rem}
#booking-notice{position:sticky;bottom:0;z-index:2}
#booking-notice[data-good=true]:not(:empty){background:#deffea;color:#0b5936}
#booking-body p+p{margin-top:8px}
#booking-body label{display:block;font-weight:650;font-size:.92rem}
#booking-body input:not([type=file]){display:block;width:100%;min-width:0;appearance:none;border-radius:10px;border:1px solid #cdd1e0;padding:10px 12px;font-size:16px;line-height:1.3;font-weight:400;background:white;min-height:45px;margin-top:4px}
#booking-body input:focus-visible{outline-color:#4853ec;outline-offset:1px}
#booking-body input::placeholder{color:#686e81}
#booking-body fieldset{border:none;display:grid;gap:10px;min-width:0;grid-template-columns:1fr 1fr;margin-top:12px}
#booking-body fieldset label:first-child{grid-column:1/-1}
#booking-body .upload{position:relative;display:flex;gap:11px;padding:11px 13px;cursor:pointer;border:1px dashed #8692de;border-radius:12px;background:#f7f8ff;color:#2230c4}
#booking-body .upload:focus-within{outline:2px solid var(--blue)}
.upload small{display:block;color:var(--muted);font-weight:500;font-size:.81rem}
.upload input{position:absolute;inset:0;opacity:0;cursor:pointer;width:100%;height:100%}
.sample{width:42px;height:42px;display:grid;place-items:center;grid-template:minmax(0,1fr)/minmax(0,1fr);border-radius:9px;background:white;overflow:hidden}
.file-row{display:flex;gap:.6rem;align-items:center;margin:12px 0 9px}
.file-row .upload{flex:1}
.remove{color:#b62344;font-weight:650;font-size:.88rem;min-height:44px}
#booking-body form>.primary,#booking-body .secondary,#booking-body>a,#booking-body>button{margin-top:16px}
#booking-body form>small{font-size:.84rem;line-height:1.36;color:var(--muted);display:block;margin-top:10px}
#booking-body .try-on{position:relative;height:clamp(114px,20dvh,180px);overflow:hidden;border-radius:13px;max-width:100%;margin-bottom:12px;background:var(--mist)}
.try-on .cast{height:95%;bottom:2%}
.try-on .scene{width:100%;height:100%}
.try-on .spot{pointer-events:none}
.try-on .spot:before{display:none}
.try-on .preview-label{position:absolute;bottom:6px;left:7px;color:white;background:#171a30c9;border-radius:6px;padding:3px 7px;font-size:.77rem;font-weight:600}
.try-on .cast.detail{max-width:none;height:545%;transform:translate(var(--x),var(--y));top:50%;bottom:auto;left:50%}
.try-on .cast.detail>img{clip-path:none}.try-on .scene:has(.detail){background:#fdfdfd}
.try-on .cast.detail .spot:not(.chosen){visibility:hidden}
.try-on .cast.detail .chosen{outline:1px dashed #ffffff88;outline-offset:4px}
#booking-body details{border-bottom:1px solid var(--line);padding:8px 0 13px}
#booking-body summary{font-size:1.05rem;font-weight:720;cursor:pointer}
#booking-body details h3{margin:14px 0 5px}
#booking-body details .primary,#booking-body details .secondary{margin:12px 0}
#booking-body .rip{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;padding:11px;background:var(--mist);margin:8px 0;border-radius:10px;justify-content:space-between}
.rip strong{font-size:1.03rem;letter-spacing:.01em;user-select:all}
.rip button{font-size:.91rem;color:var(--blue);font-weight:700;min-height:35px}
#booking-body .order{padding:14px;background:var(--mist);border-radius:12px;color:#263384;font-weight:650;margin-bottom:10px}
@media(max-width:1020px) and (min-width:841px){
  main,nav{width:calc(100% - 40px)}main{grid-template-columns:1fr 1.1fr;gap:0 22px}
  .brand{gap:5px;grid-template-columns:1.05rem 1.9rem minmax(0,1fr) 15px}
  #set{height:min(76svh,66vw)}
}
@media(max-width:840px){
  html{scrollbar-gutter:auto}
  main,nav{width:min(550px,calc(100% - 32px))}
  nav{height:60px;gap:14px}.wordmark{font-size:22px}.wordmark svg{width:26px;margin-right:5px}.wordmark span{font-size:13px;margin-left:8px;padding-left:8px}
  .direct{font-size:.87rem;padding:0 12px;min-height:38px;gap:6px}
  main{grid-template-columns:minmax(0,1fr);grid-template-areas:"intro" "viewer" "options";padding:18px 0 30px}
  h1{font-size:clamp(1.88rem,8.85vw,2.6rem)}
  .intro>p:first-of-type{margin:7px 0 0;font-size:.966rem;line-height:1.35;max-width:none}
  .viewer{position:relative;top:auto;margin-top:14px}
  #set{height:clamp(270px,min(46svh,100svh - 407px),min(118vw,550px));border-radius:17px}
  .ticker{top:10px;left:10px;gap:7px;padding:7px 9px;font-size:.75rem}
  .clock{padding-left:7px}
  #motion{width:36px;height:36px;top:8px;right:9px}
  .watermark{font-size:.7rem;bottom:8px;left:8px}
  .credits{font-size:.79rem;padding:5px 1px 0}
  #jump-cases:after{content:"";margin:0 2px 3px 7px;width:6px;height:6px;border:solid currentColor;border-width:0 1.8px 1.8px 0;transform:rotate(45deg)}
  #jump-cases{align-items:center;display:flex;font-size:.84rem;font-weight:700;color:var(--blue);padding:7px 0 7px 9px;min-height:32px}
  .credits:has(#jump-cases:not([hidden])) #schweppes-look-label{display:none}
  .premium{margin-top:6px;padding:14px;border-radius:16px}
  .line{gap:8px}h2{font-size:1.23rem}.num{width:27px;height:27px;border-radius:7px;font-size:.87rem}
  .ribbon{font-size:.77rem;padding:5px 9px}
  .premium>p{font-size:.94rem;line-height:1.36;margin:8px 0 12px}
  #premium-cta{padding-inline:8px}
  .roster{margin-top:22px}
  .brand{grid-template-columns:1.05rem 2rem minmax(0,1fr) 14px;gap:6px;min-height:66px}
  .brand-quote{font-size:.95rem}
  #live-brand-list{column-gap:13px}
}
@media(max-width:550px){
  .help{width:42px;justify-content:center}.help svg{width:21px;height:21px}
  .help span{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}
  nav{gap:5px}.wordmark{font-size:20px}.wordmark span{font-size:12px;padding-left:6px;margin-left:6px}.direct{padding:0 11px;gap:5px}.help{flex-shrink:0}
  dialog{margin:auto auto 0;width:100%;max-height:96dvh;border-radius:22px 22px 0 0}
  .sheet-head{padding:12px 16px 10px 18px}.sheet-body{padding:14px 18px max(20px,env(safe-area-inset-bottom))}
  #booking-body fieldset{grid-template-columns:1fr}
  #booking-body fieldset label:first-child{grid-column:auto}
  .sheet-head h2{font-size:1.28rem}
}
@media(max-width:397px){.wordmark span{display:none}}
@media(max-width:379px){
  nav,main{width:calc(100% - 24px)}
  .wordmark{font-size:20px}.wordmark span{display:none}
  .premium{padding:12px}.ribbon{font-size:.73rem;gap:4px;padding-inline:7px}
  #premium-cta{font-size:.94rem;gap:6px}
  #premium-cta strong{margin-left:2px;padding-left:9px}
  #premium-cta svg{width:18px}
  .roster h2{font-size:1.08rem}#starting-price{font-size:.85rem}
  #live-brand-list{column-gap:10px}.brand{gap:4px;grid-template-columns:.95rem 1.6rem minmax(0,1fr) 12px}
  .brand-name{font-size:.84rem}
}
@media(max-width:350px){
  #premium-cta svg{display:none}.ribbon svg{display:none}.ribbon{padding:6px}
  .intro>p:first-of-type{font-size:.876rem}#jump-cases{font-size:.77rem}.credits{font-size:.73rem}.line{gap:6px}.premium h2{font-size:1.12rem}
}
@media(max-height:700px) and (max-width:840px){
  nav{height:52px}main{padding-top:11px}.viewer{margin-top:10px}
  #set{height:clamp(205px,calc(100svh - 394px),315px)}.premium{margin-top:5px}.credits{padding-top:0}.premium>p{font-size:.9rem;margin:6px 0 9px}.intro>p:first-of-type{font-size:.91rem}.primary{min-height:48px}
}
@media(max-height:690px) and (max-width:840px){.ticker{top:7px;left:7px;padding:5px 8px}#set .wings .imprint:first-child{top:14%}#set .wings .imprint:last-child{top:54%}#set .custom .wings .imprint:first-child{top:19%}#set .custom .wings .imprint:last-child{top:60%}}
@media(prefers-reduced-motion:reduce){#motion{display:none}*{scroll-behavior:auto!important;animation:none!important;transition:none!important}}
`
