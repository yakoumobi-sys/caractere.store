export const CARACTERISE_PRODUCTS = [
  {
    id: 'tshirt',
    label: 'T-shirt',
    name: 'T-shirt caractérisé',
    description: 'Pour vos événements, votre staff ou votre prochaine collection.',
    action: 'Personnaliser mon T-shirt',
    image: '/images/caracterise/atelier/tshirt-yalidine.webp',
    thumbnail: '/images/caracterise/atelier/tshirt-yalidine-mini.webp',
    alt: 'T-shirt rouge Yalidine, de face et de dos',
    cutout: '/home-cutouts/tshirt.png',
  },
  {
    id: 'gilet',
    label: 'Gilet',
    name: 'Gilet caractérisé',
    description: 'Un gilet de travail multipoches pour vos équipes sur le terrain.',
    action: 'Personnaliser mon gilet',
    image: '/images/caracterise/atelier/gilet-immergas.webp',
    thumbnail: '/images/caracterise/atelier/gilet-immergas-mini.webp',
    alt: 'Gilet multipoches bleu Immergas, de face et de dos',
    cutout: '/home-cutouts/gilet.png',
  },
  {
    id: 'polo',
    label: 'Polo',
    name: 'Polo caractérisé',
    description: 'Une tenue d’équipe soignée pour l’accueil, le service ou la vente.',
    action: 'Personnaliser mon polo',
    image: '/images/caracterise/atelier/polo-maison-kesra.webp',
    thumbnail: '/images/caracterise/atelier/polo-maison-kesra-mini.webp',
    alt: 'Polo vert Maison Kesra porté, à manches courtes',
    cutout: '/home-cutouts/polo.png',
  },
  {
    id: 'polo-ml',
    label: 'Polo manches longues',
    name: 'Polo manches longues caractérisé',
    description: 'Une tenue professionnelle à votre identité, idéale toute l’année.',
    action: 'Personnaliser mon polo manches longues',
    image: '/images/caracterise/atelier/polo-ml-lion-1878.webp',
    thumbnail: '/images/caracterise/atelier/polo-ml-lion-1878-mini.webp',
    alt: 'Polo noir à manches longues, lion 1878 et accents jaunes et blancs',
    cutout: '/home-cutouts/polo.png',
  },
] as const

export function caracteriseSimulationHref(product?: typeof CARACTERISE_PRODUCTS[number]['id']) {
  return product ? `/simulation?gamme=caracterise&product=${product}` : '/simulation?gamme=caracterise'
}
