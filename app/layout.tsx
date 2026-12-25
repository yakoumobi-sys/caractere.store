import type { Metadata } from 'next'
import '@fontsource-variable/inter'
import '@fontsource-variable/oswald'
import './globals.css'
import WhatsAppContact from './components/WhatsAppContact'
import { JsonLd, jsonLdGraph, organizationLd, localBusinessLd, SITE_URL, LOGO_URL } from '@/lib/seo'

const DEFAULT_DESCRIPTION = 'Vêtements personnalisés, DTF, broderie — de 1 à 10 000 pièces. Simulation et devis gratuits. Alger, Algérie.'
const OG_IMAGE = LOGO_URL

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Caractère — Vêtements personnalisés',
    // Pages qui définissent leur propre `title` (string court) l'insèrent ici ;
    // celles qui n'en définissent pas gardent le titre par défaut ci-dessus.
    template: '%s | Caractère',
  },
  description: DEFAULT_DESCRIPTION,
  applicationName: 'Caractère Store',
  // Les pages publiques définissent leur propre canonique. Ne pas forcer '/' sur toutes les routes.
  // Autorise les extraits longs et les grandes vignettes : c'est ce qui
  // alimente les résultats enrichis et les citations des moteurs IA.
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-snippet': -1, 'max-image-preview': 'large', 'max-video-preview': -1 },
  },
  icons: {
    icon: OG_IMAGE,
    apple: OG_IMAGE,
  },
  openGraph: {
    type: 'website',
    locale: 'fr_DZ',
    siteName: 'Caractère Store',
    title: 'Caractère — Vêtements personnalisés',
    description: DEFAULT_DESCRIPTION,
    images: [{ url: OG_IMAGE }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Caractère — Vêtements personnalisés',
    description: DEFAULT_DESCRIPTION,
    images: [OG_IMAGE],
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <head>
        {/* Identité de l'entreprise sur toutes les pages : c'est ce bloc que
            Google et les assistants IA lisent pour savoir qui publie le site. */}
        <JsonLd data={jsonLdGraph(organizationLd, localBusinessLd, { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, url: SITE_URL, name: 'Caractère Store', inLanguage: 'fr-DZ', publisher: { '@id': `${SITE_URL}/#organization` } })} />
      </head>
      <body className="font-sans">{children}<WhatsAppContact /></body>
    </html>
  )
}
