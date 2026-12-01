import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { CARACTERISE_PRODUCTS } from '@/lib/caracterise'
import CaracteriseHome from '@/components/home/CaracteriseHome'

const title = 'T-shirts, polos et gilets caractérisés en Algérie | Caractère'
const description = 'Un design créé à partir de votre logo, sur T-shirt, polo ou gilet. Commandez en ligne pour votre équipe. Simulation gratuite et devis à valider avant fabrication.'

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: '/' },
  openGraph: {
    title,
    description,
    url: '/',
    type: 'website',
    locale: 'fr_DZ',
    images: ['/images/caracterise/atelier/polo-maison-kesra.webp'],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: ['/images/caracterise/atelier/polo-maison-kesra.webp'],
  },
}

export default function Home({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  const params = new URLSearchParams()
  for (const key of ['utm_source', 'utm_campaign']) {
    const value = searchParams[key]
    if (typeof value === 'string') params.set(key, value)
  }
  const product = searchParams.produit
  if (typeof product === 'string' && CARACTERISE_PRODUCTS.some(p => p.id === product)) {
    params.set('parcours', 'equipe')
    params.set('produit', product)
    redirect('/simulation?' + params.toString())
  }
  return <CaracteriseHome simulation={params.size ? '/simulation?' + params.toString() : '/simulation'} />
}
