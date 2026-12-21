import test from "node:test"
import assert from "node:assert/strict"
import {readFileSync} from "node:fs"
import {createRequire} from "node:module"
import vm from "node:vm"

const req = createRequire(import.meta.url)
const ts = req(process.env.LIVE_TEST_TYPESCRIPT || "typescript")
const root = new URL("../app/live/", import.meta.url)
const modules = new Map()
function load(path) {
  const key = path.href
  if (modules.has(key)) return modules.get(key)
  const file = readFileSync(path, "utf8")
  const js = ts.transpileModule(file, {compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS},reportDiagnostics:true})
  assert.deepEqual(js.diagnostics, [])
  const exports = {}
  vm.runInThisContext("(function(exports,require){" + js.outputText + "\n})")(exports, name=>load(new URL(name+".ts",path)))
  modules.set(key,exports)
  return exports
}
const support = load(new URL("live-moment.ts",root))
const next = []
const banner = {hidden:true, classList:{remove(){},add(){}},replaceChildren(...children){this.children=children}}
const code = vm.runInNewContext(support.liveMomentScript + "\n;({liveClock,liveElapsed,liveAcceptance})",{
  performance:{now:()=>100},document:{createElement:()=>({})},setTimeout(fn){return next.push(fn)}
})
const start = Date.parse("2026-12-19T17:00:00Z"), hour = 3600000

test("elapsed starts at the real live start and exceeds 24 hours without rolling over",()=>{
  const sync=code.liveClock({start,now:start+30*hour,end:null,finish:0})
  assert.equal(code.liveElapsed(sync,start+30*hour+62000),"30:01:02")
  assert.equal(code.liveElapsed(sync,start),"00:00:00")
  assert.equal(code.liveElapsed(sync,start-1),null)
  assert.equal(code.liveElapsed(code.liveClock({now:start,end:null}),start),null)
})
test("manual closure freezes elapsed time; old numbered deadline retains enforcement",()=>{
  const stop = start+100*hour
  assert.equal(code.liveElapsed(code.liveClock({start,now:stop,end:null,finish:stop}),stop+hour),"100:00:00")
  assert.equal(code.liveElapsed(code.liveClock({start,now:stop,end:start+24*hour}),stop),"24:00:00")
})
test("fresh accepts animate once each in order, even if logos have not appeared yet",()=>{
  const feed=code.liveAcceptance(banner)
  const e=(id,zone,brand)=>({id,zone,brand,time:start+id.charCodeAt(0)})
  const a=e("a",0,"Earlier"), b=e("b",9,"Fond ABC"), c=e("c",3,"Marque B")
  feed({accepted:[a],visuals:{}})
  assert.equal(banner.hidden,true)
  feed({accepted:[c,b,a],visuals:{}})
  assert.equal(banner.children[0].textContent,"Nouvelle marque acceptée · Fond animé")
  assert.equal(banner.children[1].textContent,"Fond ABC")
  feed({accepted:[c,b,a],visuals:{9:{id:"b"}}})
  assert.equal(next.length,1)
  next.shift()()
  assert.equal(banner.children[1].textContent,"Marque B")
  next.shift()()
  assert.equal(banner.hidden,true)
  feed({accepted:[e("d",4,"Visuel masqué"),c,b,a],visuals:{}})
  assert.equal(banner.hidden,true)
})
test("legacy to new feed transition does not replay old accepts or react to rotating visuals",()=>{
  const feed=code.liveAcceptance(banner)
  const sale={zone:1,time:start+60000,brand:"A",price:500}
  feed({recent:[sale],visuals:{1:{id:"previous"}}})
  feed({recent:[sale],visuals:{1:{id:"different"}}})
  feed({accepted:[{...sale,id:"published"}],recent:[sale]})
  assert.equal(banner.hidden,true)
  feed({accepted:[{...sale,id:"accept2",time:sale.time+1000,brand:"B"},{...sale,id:"published"}]})
  assert.equal(banner.children[1].textContent,"B")
  next.shift()()
})
test("legacy public and OBS pages emit valid interactive scripts with elapsed timer and acceptance banner",async()=>{
  for(const [route,path] of [["route.ts","/live?ancien=1"],["direct/route.ts","/live/direct?studio=1&ancien=1"]]){
    const html=await (await load(new URL(route,root)).GET(new Request("https://www.caracteredz.com"+path))).text()
    assert.match(html,/Temps écoulé depuis le début du live/)
    assert.match(html,/class="live-moment" role="status"/)
    assert.match(html,/\.live-moment\.show\{animation:/)
    assert.match(html,/prefers-reduced-motion/)
    assert.equal((html.match(/function liveAcceptance\(/g)||[]).length,1)
    const scripts = Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/g),match=>match[1])
    assert.ok(scripts.length)
    for(const js of scripts) assert.doesNotThrow(()=>new vm.Script(js))
    if(route==="route.ts"){
      assert.match(html,/reader\.readAsDataURL\(valid\)/)
      assert.match(html,/Enchérir sur le fond/)
    }
  }
})

test("OBS header has bidding between the wordmark and LIVE status; one logo rotates every five seconds",async()=>{
  const html=await load(new URL("direct/route.ts",root)).GET(new Request("https://www.caracteredz.com/live/direct?ancien=1")).text()
  const header=html.match(/<header class="head">([\s\S]*?)<\/header>/)[1]
  assert.match(header, /Caractère<small>Agency<\/small>[\s\S]*?href="\/live#arene">Enchérir sur une case<\/a>[\s\S]*?id="state"/)
  assert.equal((html.match(/class="hero-logo imagebox"/g)||[]).length,1)
  assert.doesNotMatch(html, /id="choices"|class="mini"|}, 7000\);/)
  assert.match(html,/Marques en place\. À vous de jouer\./)
  assert.match(html,/animation:progress 5s linear forwards/)
  assert.match(html,/}, 5000\);/)
  assert.match(html,/unique\.has\(key\)/)
  assert.match(html,/grid-template-rows:clamp\(54px,7\.5dvh,90px\) clamp\(58px,9\.5dvh,100px\)/)
})

test("both views preserve the current logo after bid protection and remove the editorial takeover",async()=>{
  const direct=await load(new URL("direct/route.ts",root)).GET(new Request("https://www.caracteredz.com/live/direct?ancien=1")).text()
  const auction=await (await load(new URL("route.ts",root)).GET(new Request("https://www.caracteredz.com/live?ancien=1"))).text()
  for(const html of [direct,auction]){
    assert.doesNotMatch(html,/isSchweppesLook|baselineMarks|featuredZones/)
    assert.match(html,/image=display|searchParams\.get\("image"\)/)
  }
  assert.match(direct,/labels\.map\(\(_,i\) => readEntry\(raw\?\.\[i\],i\)\)/)
  assert.match(auction,/const words = safeName\(visual\?\.text\);\s*const src = visualUrl\(visual\?\.src,i\);/)
})
