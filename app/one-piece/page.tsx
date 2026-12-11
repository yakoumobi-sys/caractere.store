import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import Script from 'next/script'
import OnePieceShop from './OnePieceShop'
import PersoLink from './PersoLink'

const title = 'Hoodie One Piece — Tu deviens ton perso préféré'
const description = 'Hoodies One Piece Luffy, Zoro, Law, Ace et Barbe Blanche. Impression DTF premium devant, dos et manche. 3 740 DA, livraison gratuite à Alger, 500 DA partout en Algérie.'
const url = 'https://www.caracteredz.com/one-piece'

export const metadata: Metadata = {
  title, description, alternates: { canonical: url },
  openGraph: { title, description, url, locale: 'fr_DZ', type: 'website', images: [{ url: '/images/one-piece/hero-rack.webp', width: 1200, height: 1200 }] },
}

const display = { fontFamily: 'var(--font-display)' } as const
const RED = '#e0301e'

const persos = [
  { id: 'luffy', name: 'Luffy', img: '/images/one-piece/look-luffy-lantern.webp' },
  { id: 'zoro', name: 'Zoro', img: '/images/one-piece/look-zoro.webp' },
  { id: 'law', name: 'Law', img: '/images/one-piece/look-law.webp' },
  { id: 'ace', name: 'Ace', img: '/images/one-piece/look-ace-sunset.webp' },
]
const lookbook = [
  { src: '/images/one-piece/look-crew.webp', alt: 'Quatre hoodies vus de dos : Zoro, Luffy, Law et Ace' },
  { src: '/images/one-piece/look-torii.webp', alt: 'Hoodie Luffy porté, cicatrice en X devant' },
  { src: '/images/one-piece/look-ace.webp', alt: 'Hoodie Ace porté avec le collier rouge' },
  { src: '/images/one-piece/hero-portrait.webp', alt: 'Hoodie Luffy, tu deviens ton perso préféré' },
  { src: '/images/one-piece/look-law.webp', alt: 'Hoodie Law avec DEATH sur la manche' },
]
const perks = [
  { icon: '◆', title: 'Impression DTF premium', text: 'Couleurs vives, détails nets, toucher souple. Imprimé dans notre atelier à Alger.' },
  { icon: '✦', title: 'Le perso, pas juste un logo', text: 'Devant, dos et manche : le hoodie reprend ce que ton perso porte vraiment.' },
  { icon: '⬢', title: 'Coupe streetwear', text: 'Hoodie noir épais, capuche et poche kangourou. Se porte toute la saison.' },
]
const faq = [
  ['Combien coûte la livraison ?', 'Gratuite à Alger. 500 DA dans toutes les autres wilayas. La livraison se fait uniquement à domicile.'],
  ['Comment se passe la commande ?', 'Tu remplis le formulaire en 1 minute. Notre équipe t’appelle pour confirmer, puis on envoie ton hoodie à ton adresse.'],
  ['Comment choisir ma taille ?', 'La coupe est streetwear. Si tu hésites entre deux tailles, écris-nous sur WhatsApp avant de commander.'],
  ['Comment laver mon hoodie ?', 'À l’envers, à 30 °C maximum, sans repasser directement sur l’impression. Les couleurs restent vives plus longtemps.'],
]

export default function OnePiecePage() {
  return <div className="min-h-screen bg-[#0c0a09] text-[#f5efe6] antialiased">
    <Script id="meta-pixel-one-piece" strategy="afterInteractive">{`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','1107588608797548');fbq('track','PageView');`}</Script>

    <div className="px-4 py-2 text-center text-[11px] font-bold uppercase tracking-[.14em] text-white sm:text-xs" style={{ background: RED }}>
      🚚 Livraison gratuite à Alger · 500 DA partout en Algérie
    </div>

    <header className="sticky top-0 z-50 border-b border-white/5 bg-[#0c0a09]/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-8">
        <Link href="/" className="text-xl font-black tracking-[.18em]" style={display}>CARACTÈRE<span style={{ color: RED }}>.</span></Link>
        <a href="#commande" className="rounded-full border border-white/20 px-4 py-2 text-xs font-black uppercase tracking-wider hover:border-white/50">Commander</a>
      </div>
    </header>

    <main>
      {/* HERO */}
      <section className="mx-auto grid max-w-6xl items-center gap-8 px-4 pb-6 pt-7 sm:px-8 md:pt-14 lg:grid-cols-[1fr_1.05fr]">
        <div>
          <p className="text-xs font-black uppercase tracking-[.22em] text-[#e8b54a]">Collection One Piece · Caractère</p>
          <h1 className="mt-3 text-[clamp(2.7rem,9vw,5.4rem)] font-black uppercase leading-[.98] tracking-[-.01em]" style={display}>
            Ne porte pas<br />ton perso préféré.<br /><span style={{ color: RED }}>Deviens-le.</span>
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-[#cfc5ba] sm:text-lg">Le chapeau de Luffy, les sabres de Zoro, le collier d’Ace. Imprimés en DTF premium sur un hoodie noir, devant, dos et manche.</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
            <a href="#commande" className="inline-flex min-h-[58px] items-center gap-3 rounded-full px-7 text-lg font-black uppercase text-white shadow-[0_12px_34px_-10px_rgba(224,48,30,.8)] transition hover:brightness-110" style={{ background: RED, ...display }}>Choisir mon perso <span aria-hidden="true">↓</span></a>
            <div><p className="text-3xl font-black leading-none">3 740 DA</p><p className="mt-1 text-xs text-[#9d9289]">Livraison à domicile</p></div>
          </div>
          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-[#cfc5ba]">
            <li>✓ 5 persos</li><li>✓ Tailles S → XXL</li><li>✓ Confirmation par téléphone</li>
          </ul>
        </div>
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {[persos[0], persos[1], persos[3]].map((p, i) => <div key={p.id} className={'relative aspect-[2/3] overflow-hidden rounded-[18px] sm:rounded-[22px] ' + (i === 1 ? 'translate-y-5' : '')}>
            <Image src={p.img} alt={'Hoodie ' + p.name + ' porté'} fill priority sizes="(max-width:1024px) 33vw, 18vw" className="object-cover" />
            <span className="absolute bottom-2 left-2 rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-black uppercase tracking-wider backdrop-blur">{p.name}</span>
          </div>)}
        </div>
      </section>

      {/* BANDEAU PERSOS */}
      <div className="mt-10 overflow-hidden border-y border-white/10 bg-[#141110] py-4">
        <p className="whitespace-nowrap text-center text-sm font-black uppercase tracking-[.3em] text-[#8a8078]" style={display}>Luffy <span style={{ color: RED }}>✕</span> Zoro <span style={{ color: RED }}>✕</span> Barbe Blanche <span style={{ color: RED }}>✕</span> Law <span style={{ color: RED }}>✕</span> Ace</p>
      </div>

      {/* CHOISIS TON CAMP */}
      <section className="mx-auto max-w-6xl px-4 pt-14 sm:px-8 md:pt-20">
        <p className="text-xs font-black uppercase tracking-[.22em]" style={{ color: RED }}>Choisis ton camp</p>
        <h2 className="mt-2 text-4xl font-black uppercase leading-none sm:text-5xl" style={display}>Quel perso es-tu ?</h2>
        <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {persos.map(p => <PersoLink key={p.id} id={p.id} className="group relative block aspect-[3/4] overflow-hidden rounded-[22px] text-left">
            <Image src={p.img} alt={'Hoodie ' + p.name} fill sizes="(max-width:640px) 50vw, 25vw" className="object-cover transition duration-500 group-hover:scale-105" />
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent p-4 pt-14">
              <span className="block text-2xl font-black uppercase leading-none" style={display}>{p.name}</span>
              <span className="mt-1 block text-xs font-bold uppercase tracking-wider text-[#e8b54a]">Commander →</span>
            </span>
          </PersoLink>)}
        </div>
        <p className="mt-3 text-sm text-[#9d9289]">+ Barbe Blanche, disponible dans le formulaire.</p>
      </section>

      <OnePieceShop />

      {/* POURQUOI */}
      <section className="border-y border-white/10 bg-[#141110] px-4 py-14 sm:px-8 md:py-20">
        <div className="mx-auto grid max-w-6xl gap-4 md:grid-cols-3">
          {perks.map(p => <div key={p.title} className="rounded-[22px] border border-white/10 bg-[#0c0a09] p-6">
            <span className="text-2xl" style={{ color: RED }} aria-hidden="true">{p.icon}</span>
            <h3 className="mt-3 text-xl font-black uppercase" style={display}>{p.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#b8ada3]">{p.text}</p>
          </div>)}
        </div>
      </section>

      {/* LOOKBOOK */}
      <section className="py-14 md:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-8">
          <p className="text-xs font-black uppercase tracking-[.22em] text-[#e8b54a]">Lookbook</p>
          <h2 className="mt-2 text-4xl font-black uppercase leading-none sm:text-5xl" style={display}>Porté dans la rue.</h2>
        </div>
        <div className="mt-7 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-3 sm:px-8 [scrollbar-width:none] lg:mx-auto lg:max-w-6xl">
          {lookbook.map(l => <div key={l.src} className="relative aspect-[2/3] w-[64vw] max-w-[300px] shrink-0 snap-start overflow-hidden rounded-[22px]">
            <Image src={l.src} alt={l.alt} fill sizes="300px" className="object-cover" />
          </div>)}
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-4 pb-14 sm:px-8">
        <h2 className="mb-5 text-3xl font-black uppercase" style={display}>Questions fréquentes</h2>
        {faq.map(([q, a]) => <details key={q} className="group border-t border-white/10 py-4 last:border-b">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold">{q}<span className="text-xl transition group-open:rotate-45" style={{ color: RED }} aria-hidden="true">+</span></summary>
          <p className="mt-3 leading-relaxed text-[#b8ada3]">{a}</p>
        </details>)}
      </section>

      {/* CTA FINAL */}
      <section className="relative overflow-hidden px-4 py-16 text-center sm:px-8 md:py-24">
        <Image src="/images/one-piece/hero-rack.webp" alt="" fill sizes="100vw" className="object-cover opacity-25" />
        <div className="relative">
          <h2 className="mx-auto max-w-3xl text-[clamp(2.2rem,7vw,4.5rem)] font-black uppercase leading-[.98]" style={display}>Ton équipage<br />t’attend.</h2>
          <p className="mx-auto mt-4 max-w-md text-[#cfc5ba]">3 740 DA · Gratuit à Alger · 500 DA partout en Algérie.</p>
          <a href="#commande" className="mt-7 inline-flex min-h-[58px] items-center rounded-full px-8 text-lg font-black uppercase text-white" style={{ background: RED, ...display }}>Je commande mon hoodie</a>
        </div>
      </section>
    </main>

    <footer className="border-t border-white/10 px-4 pb-28 pt-6 text-center text-sm text-[#7d736b] lg:pb-8">
      <Link href="/" className="font-black text-[#cfc5ba]">Caractère.</Link> · Atelier textile · Alger
    </footer>
  </div>
}
