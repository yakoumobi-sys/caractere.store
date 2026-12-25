import type { Metadata } from 'next'
import type { ReactNode } from 'react'

export const metadata: Metadata = {
  title: "Créer sa marque de vêtements en Algérie",
  description: "Découvrez les textiles personnalisables, la broderie et le DTF pour lancer votre collection. Demandez une simulation à Caractère.",
  alternates: { canonical: '/particuliers' },
}

export default function Layout({ children }: { children: ReactNode }) {
  return <>{children}</>
}
