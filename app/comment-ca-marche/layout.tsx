import type { Metadata } from 'next'
import type { ReactNode } from 'react'

export const metadata: Metadata = {
  title: "Comment personnaliser un vêtement en Algérie ?",
  description: "Découvrez les étapes pour choisir un textile, envoyer votre logo, valider une simulation et commander chez Caractère.",
  alternates: { canonical: '/comment-ca-marche' },
}

export default function Layout({ children }: { children: ReactNode }) {
  return <>{children}</>
}
