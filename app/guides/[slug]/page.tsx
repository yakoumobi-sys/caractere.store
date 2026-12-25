import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { guides } from '@/lib/seo-guides'
import { SITE_URL, JsonLd, breadcrumbLd } from '@/lib/seo'
export const dynamicParams = false
export function generateStaticParams(){return guides.map(g=>({slug:g.slug}))}
export function generateMetadata({params}:{params:{slug:string}}): Metadata {
 const g=guides.find(x=>x.slug===params.slug); if(!g)return {}
 return {title:g.title,description:g.lead,alternates:{canonical:'/guides/'+g.slug},openGraph:{title:g.title,description:g.lead,url:SITE_URL+'/guides/'+g.slug,type:'article',locale:'fr_DZ'}}
}
export default function Guide({params}:{params:{slug:string}}){
 const g=guides.find(x=>x.slug===params.slug); if(!g)notFound()
 return <main className="mx-auto max-w-3xl px-6 py-12 text-slate-900 bg-white">
 <JsonLd data={{'@context':'https://schema.org',...breadcrumbLd([{name:'Accueil',path:'/'},{name:'Guides',path:'/guides'},{name:g.title,path:'/guides/'+g.slug}])}}/>
 <nav aria-label="Fil d’Ariane" className="mb-10 text-sm text-slate-600"><Link href="/">Caractère</Link> / <Link href="/guides">Guides</Link></nav>
 <p className="text-xs font-bold uppercase tracking-widest text-slate-600">Atelier textile · Alger</p>
 <h1 className="my-4 text-4xl font-black leading-tight">{g.title}</h1><p className="text-lg leading-relaxed">{g.lead}</p>
 <Link href={g.cta} className="mt-7 inline-block rounded-xl bg-slate-900 px-6 py-4 font-bold text-white">{g.label} →</Link>
 {g.sections.map(([heading,body])=><section key={heading} className="my-10"><h2 className="mb-3 text-2xl font-bold">{heading}</h2><p className="leading-relaxed">{body}</p></section>)}
 <section className="my-10"><h2 className="mb-4 text-2xl font-bold">Questions fréquentes</h2>{g.faq.map(([q,a])=><div key={q} className="border-t border-slate-200 py-4"><h3 className="font-bold">{q}</h3><p className="mt-2 leading-relaxed">{a}</p></div>)}</section>
 <div className="rounded-2xl border border-slate-200 p-6"><h2 className="text-xl font-bold">Parlons de votre projet</h2><p className="my-3">Confiez votre logo à notre atelier et validez une proposition adaptée avant fabrication.</p><Link className="font-bold underline" href={g.cta}>{g.label}</Link> · <Link className="underline" href="/produits">Catalogue</Link></div>
 <section className="my-10"><h2 className="text-xl font-bold">À découvrir aussi</h2><ul className="mt-4 space-y-2">{guides.filter(x=>x.slug!==g.slug).map(x=><li key={x.slug}><Link className="underline" href={'/guides/'+x.slug}>{x.title}</Link></li>)}</ul></section>
 </main>
}
