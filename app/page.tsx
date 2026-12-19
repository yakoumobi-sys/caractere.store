import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { CARACTERISE_PRODUCTS } from '@/lib/caracterise'
import CaracteriseHome from '@/components/home/CaracteriseHome'

const title = 'Caractère — Vêtements personnalisés et caractérisés en Algérie'
const description = 'Le vêtement devient le logo. Personnalisez vos t-shirts, polos et gilets avec Caractère, atelier à Alger. Demandez votre simulation gratuite.'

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
    images: ['/images/caracterise/atelier/tshirt-yalidine.webp'],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: ['/images/caracterise/atelier/tshirt-yalidine.webp'],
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
  params.set('gamme', 'caracterise')
  params.set('product', 'tshirt')
  return <CaracteriseHome simulation={'/simulation?' + params.toString()} />
}
