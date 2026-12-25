import type { MetadataRoute } from 'next'
import { guides } from '@/lib/seo-guides'
import { ONI_PRODUCTS, ONI_ROOT } from '@/lib/oni-dragon'
import { SECTEURS } from '@/lib/entreprises-data'

const SITE_URL = 'https://www.caracteredz.com'

// Uniquement les pages de contenu public destinées à être indexées — pas
// /auth/*, /admin/*, /dashboard, /suivi/[reference] (pages par utilisateur/
// commande, pas de contenu générique), /entreprises/commande (outil en
// noindex) ni /api/*.
const routes: { path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'] }[] = [
  { path: '/', priority: 1, changeFrequency: 'weekly' },
  { path: '/guides', priority: 0.7, changeFrequency: 'monthly' },
  ...guides.map(g => ({ path: '/guides/' + g.slug, priority: 0.8, changeFrequency: 'monthly' as const })),
  { path: '/entreprises', priority: 0.9, changeFrequency: 'weekly' },
  // Pages secteur : une entrée par métier équipé, générée depuis la même
  // source que les pages elles-mêmes pour qu'aucune URL ne puisse manquer.
  ...SECTEURS.map(s => ({
    path: `/entreprises/${s.slug}`,
    priority: 0.85,
    changeFrequency: 'monthly' as const,
  })),
  { path: '/particuliers', priority: 0.8, changeFrequency: 'weekly' },
  { path: '/print-on-demand', priority: 0.8, changeFrequency: 'weekly' },
  { path: '/simulation', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/devis-express', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/produits', priority: 0.8, changeFrequency: 'weekly' },
  { path: '/collection', priority: 0.7, changeFrequency: 'weekly' },
  { path: ONI_ROOT, priority: 0.7, changeFrequency: 'weekly' },
  ...ONI_PRODUCTS.map(p => ({ path: ONI_ROOT + '/' + p.id, priority: 0.6, changeFrequency: 'weekly' as const })),
  { path: '/comment-ca-marche', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/privilege', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/configurateur', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/kit-creatif', priority: 0.7, changeFrequency: 'weekly' },
  { path: '/one-piece', priority: 0.6, changeFrequency: 'weekly' },
  { path: '/avis', priority: 0.6, changeFrequency: 'weekly' },
  { path: '/mentions-legales', priority: 0.3, changeFrequency: 'yearly' },
]

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map(({ path, priority, changeFrequency }) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency,
    priority,
  }))
}
