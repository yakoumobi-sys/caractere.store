import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { existsSync } from 'node:fs'
import { join } from 'node:path'

const title = 'Kit créatif — Crée ton T-shirt unique'
const description = 'Offre un cadeau fait de tes propres mains : un T-shirt à personnaliser avec des lettres thermocollantes et un fer à repasser.'
export const metadata: Metadata = {
  title, description, alternates: { canonical: 'https://www.caracteredz.com/kit-creatif' },
  openGraph: { title, description, url: 'https://www.caracteredz.com/kit-creatif', locale: 'fr_DZ', type: 'website' },
}
const wa = 'https://wa.me/213557440522?text=' + encodeURIComponent('Bonjour Caractère ! Je souhaite commander le kit créatif T-shirt + lettres thermocollantes. Quelles sont les tailles, couleurs et les prix disponibles ?')
const colors = ['#f6efe1','#292523','#c7796e','#e6c8aa','#f4ded8','#82695c','#a84635']
const steps = [
  { n:'01', title:'Découpe', desc:'Choisis les lettres de ton message et découpe-les avec des ciseaux.', photo:'decoupe', symbol:'✂' },
  { n:'02', title:'Compose', desc:'Place tes lettres sur le T-shirt, jusqu’à obtenir le design qui te ressemble.', photo:'placement', symbol:'Aa' },
  { n:'03', title:'Presse', desc:'Utilise un fer sans vapeur et le papier de protection adapté, selon la notice du kit.', photo:'repassage', symbol:'♨' },
  { n:'04', title:'Révèle', desc:'Retire le film au moment indiqué dans la notice. Ton vêtement est prêt !', photo:'film', symbol:'✦' },
]
function Letters({ text, small = false }: { text: string; small?: boolean }) {
  return <div aria-label={text} className="flex flex-wrap justify-center gap-1" style={{fontSize:small?'clamp(14px,2vw,24px)':'clamp(22px,3.3vw,46px)'}}>
    {Array.from(text).map((letter,i) => letter===' ' ? <span key={i} className="w-3" aria-hidden="true"/> : <span key={i} aria-hidden="true" style={{background:colors[i%colors.length],color:[1,5,6].includes(i%colors.length)?'#fff8eb':'#211d1a',fontFamily:i%3===0?'Georgia, serif':i%3===1?'Times New Roman, serif':'Georgia, serif',fontStyle:i%4===2?'italic':'normal',transform:'rotate('+((i%5)-2)*2+'deg)',lineHeight:1.12,padding:'0.05em 0.12em',fontWeight:700}}>{letter}</span>)}
  </div>
}
function Shirt({text='MON STYLE',white=false}:{text?:string;white?:boolean}) {
  return <div className="relative mx-auto w-full max-w-[470px] aspect-[1.05]">
    <svg viewBox="0 0 420 400" className="absolute inset-0 w-full h-full" aria-hidden="true">
      <path d="M149 32 103 48 20 103 63 184 109 159 109 367 Q210 384 311 367 L311 159 357 184 400 103 317 48 271 32 Q210 91 149 32Z" fill={white?'#fffdf8':'#252424'} stroke={white?'#d9d4cb':'#111'} strokeWidth="2"/>
      <path d="M149 32 Q210 91 271 32 L259 27 Q210 70 161 27Z" fill={white?'#e8e4dc':'#141313'}/>
      <path d="M109 159 116 106 M311 159 304 106 M109 357 Q210 372 311 357" stroke={white?'#e5dfd6':'#3a3837'} strokeWidth="2" fill="none"/>
    </svg>
    <div className="absolute left-[28%] right-[28%] top-[39%]"><Letters text={text} small/></div>
  </div>
}
function Sheet() {
  return <div className="rounded-md border border-[#d6cfc6] bg-[#f3efea] p-3 shadow-lg">
    <div className="mb-2 text-[10px] font-black leading-tight uppercase tracking-wider">Caractère.<br/>Pack de thermocollants</div>
    <div className="grid grid-cols-7 gap-1">{Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ!').map((l,i)=><span key={i} style={{background:colors[i%colors.length],color:[1,5,6].includes(i%colors.length)?'#fff8eb':'#211d1a'}} className="aspect-[.8] grid place-items-center font-serif font-bold text-sm sm:text-xl">{l}</span>)}</div>
  </div>
}
function Photo({name,alt,children,priority=false}:{name:string;alt:string;children:React.ReactNode;priority?:boolean}) {
  const src='/images/kit-creatif/'+name+'.webp'
  if(existsSync(join(process.cwd(),'public',src))) return <Image src={src} alt={alt} width={1122} height={1402} priority={priority} sizes="(max-width: 768px) 100vw, 50vw" className="h-full w-full object-cover rounded-[24px]"/>
  return <>{children}</>
}
function CTA({label='Je veux mon kit créatif'}:{label?:string}) {
  return <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[56px] items-center justify-center gap-4 rounded-full bg-[#b93723] px-7 py-4 text-base font-extrabold text-white hover:bg-[#922b1b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#b93723]">{label}<span aria-hidden="true">↗</span></a>
}
export default function KitCreatif() {
  return <div className="min-h-screen bg-[#faf7ef] text-[#211e1b]">
    <header className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-5 sm:px-8">
      <Link href="/" className="text-2xl font-black tracking-tighter">Caractère<span className="text-[#b93723]">.</span></Link>
      <a href="#kit" className="text-sm font-semibold underline underline-offset-4">Découvrir le kit</a>
    </header>
    <main>
      <section className="mx-auto grid max-w-6xl items-center gap-8 px-5 pb-14 pt-5 sm:px-8 md:grid-cols-2 md:pb-24 md:pt-10">
        <div>
          <p className="mb-5 inline-block rounded-full border border-[#cdbdb1] px-4 py-2 text-xs font-bold uppercase tracking-[.16em]">Le kit créatif Caractère</p>
          <h1 className="text-[clamp(3rem,6.8vw,6.2rem)] font-black leading-[.94] tracking-[-.065em]">Le plus beau cadeau.<br/><span className="text-[#b93723]">C’est celui que tu crées.</span></h1>
          <p className="my-6 max-w-lg text-lg leading-relaxed text-[#514941]">Un T-shirt, des lettres thermocollantes et ton imagination. Crée un vêtement unique, pour toi ou pour quelqu’un que tu aimes, avec un simple fer à repasser.</p>
          <CTA/><p className="mt-3 text-sm text-[#625951]">Demande le prix et la disponibilité sur WhatsApp.</p>
        </div>
        <div className="relative overflow-hidden rounded-[28px] bg-[#e3ded5]">
          <Photo name="hero" alt="Kit Caractère avec T-shirt noir et planches de lettres thermocollantes" priority>
            <div className="relative min-h-[390px] p-5 sm:p-7">
              <span className="relative z-10 inline-block -rotate-3 rounded-full bg-[#b93723] px-4 py-3 text-sm font-black text-white">100% PERSONNEL</span>
              <div className="relative w-[82%] -rotate-6 pt-3"><Shirt text="MON STYLE"/></div>
              <div className="absolute bottom-6 right-5 w-[36%] rotate-6"><Sheet/></div>
              <div className="absolute bottom-5 left-5 text-xs font-bold uppercase tracking-widest">Illustration du kit</div>
            </div>
          </Photo>
        </div>
      </section>
      <div className="bg-[#252321] px-5 py-4 text-center text-sm font-bold uppercase tracking-[.16em] text-[#fff8ed]">Découpe · Compose · Presse · Porte</div>
      <section id="kit" className="mx-auto grid max-w-6xl scroll-mt-8 items-center gap-8 px-5 py-16 sm:px-8 md:grid-cols-2 md:py-24">
        <div className="overflow-hidden rounded-[28px] bg-[#e7ded1]">
          <Photo name="pack" alt="Planches de lettres thermocollantes Caractère"><div className="flex min-h-[350px] items-center justify-center p-10"><div className="w-[43%] -rotate-12"><Sheet/></div><div className="-ml-8 w-[49%] rotate-6"><Sheet/></div></div></Photo>
        </div>
        <div><p className="text-xs font-black uppercase tracking-[.18em] text-[#b93723]">Un cadeau qui a du sens</p>
          <h2 className="mb-5 mt-3 text-4xl font-black leading-tight tracking-tight sm:text-5xl">Tout commence par une idée.</h2>
          <p className="mb-6 text-lg leading-relaxed text-[#514941]">Un prénom, une date avec des lettres, un mot doux ou une blague que vous seuls comprenez. Compose ton message et transforme un T-shirt ordinaire en quelque chose qui te ressemble.</p>
          <div className="divide-y divide-[#d9cfc4] border-y border-[#d9cfc4]">
            {['Un T-shirt à personnaliser','Des planches de lettres de styles et couleurs variés','Des créations à réaliser chez toi'].map(t=><div key={t} className="flex items-center gap-3 py-4 font-semibold"><span className="text-[#b93723]">✓</span>{t}</div>)}
          </div>
        </div>
      </section>
      <section className="bg-[#eee7db] px-5 py-16 sm:px-8 md:py-24">
        <div className="mx-auto max-w-6xl"><p className="text-xs font-black uppercase tracking-[.18em] text-[#b93723]">À faire soi-même</p><h2 className="mb-8 mt-3 text-4xl font-black tracking-tight sm:text-5xl">4 étapes. À toi de jouer.</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{steps.map(s=><article key={s.n} className="overflow-hidden rounded-[24px] bg-[#faf7ef]">
          <div className="aspect-[4/5] overflow-hidden bg-[#ded5c8]"><Photo name={s.photo} alt={s.title+' — personnalisation du T-shirt'}><div className="grid h-full place-items-center"><span className="font-serif text-8xl text-[#b93723]" aria-hidden="true">{s.symbol}</span></div></Photo></div>
          <div className="p-5"><span className="text-xs font-black text-[#b93723]">{s.n}</span><h3 className="my-2 text-2xl font-black tracking-tight">{s.title}</h3><p className="text-sm leading-relaxed text-[#514941]">{s.desc}</p></div>
        </article>)}</div></div>
      </section>
      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8 md:py-24">
        <div className="text-center"><p className="text-xs font-black uppercase tracking-[.18em] text-[#b93723]">Laisse parler ton imagination</p><h2 className="mb-8 mt-3 text-4xl font-black tracking-tight sm:text-5xl">Ton message. Tes règles.</h2></div>
        <div className="grid gap-4 sm:grid-cols-3">{[{text:'MAMA',white:true},{text:'DZ FOREVER',white:false},{text:'MON AMOUR',white:true}].map(x=><div key={x.text} className="overflow-hidden rounded-[24px] bg-[#e6dfd3] p-3"><Shirt text={x.text} white={x.white}/><p className="pb-4 text-center text-sm font-bold">{x.text}</p></div>)}</div>
        <p className="mt-4 text-center text-xs text-[#625951]">Exemples de compositions à personnaliser.</p>
      </section>
      <section className="bg-[#252321] px-5 py-16 text-center text-[#fff8ed] md:py-24">
        <h2 className="mx-auto max-w-3xl text-4xl font-black leading-tight tracking-tight sm:text-6xl">Ne lui offre pas juste un T-shirt.<br/>Offre-lui une histoire.</h2>
        <p className="mx-auto mb-7 mt-5 max-w-lg text-lg text-[#ded2c6]">À créer seul, à deux, ou pour surprendre une personne qui compte.</p><CTA label="Commander sur WhatsApp"/>
      </section>
      <section className="mx-auto max-w-3xl px-5 py-16 sm:px-8">
        <h2 className="mb-6 text-3xl font-black tracking-tight">Questions fréquentes</h2>
        {[['Faut-il une machine spéciale ?','Le kit est conçu pour une application au fer à repasser compatible. Suis la notice et utilise une surface stable, sans vapeur.'],['Comment laver mon T-shirt ?','Respecte les instructions d’entretien fournies avec les transferts. Lave sur l’envers et évite de repasser directement sur les motifs.'],['Quelles tailles et couleurs sont disponibles ?','Contacte-nous sur WhatsApp pour connaître les options disponibles et le prix du kit.'],['Peut-on ajouter des lettres plus tard ?','Oui, sur une zone libre du vêtement, en respectant les instructions d’application et en protégeant les motifs déjà posés.']].map(([q,a])=><details key={q} className="border-t border-[#d9cfc4] py-4"><summary className="cursor-pointer font-bold">{q}</summary><p className="mt-3 leading-relaxed text-[#514941]">{a}</p></details>)}
      </section>
    </main>
    <footer className="border-t border-[#d9cfc4] px-5 pb-28 pt-6 text-center text-sm text-[#514941]"><Link href="/" className="font-black">Caractère.</Link> · Atelier textile · Aïn Benian</footer>
  </div>
}
