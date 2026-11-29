export const CARACTERISE_PRODUCTS = [
  {
    id: 'tshirt',
    label: 'T-shirt',
    name: 'T-shirt caractérisé',
    description: 'Pour vos événements, votre staff ou votre prochaine collection.',
    action: 'Personnaliser mon T-shirt',
    image: '/images/caracterise/atelier/saif-signature.webp',
    thumbnail: '/images/caracterise/atelier/saif-signature-mini.webp',
    alt: 'T-shirt Saif Islam Parfums noir et or, de face et de dos',
    cutout: '/home-cutouts/tshirt.png',
  },
  {
    id: 'polo',
    label: 'Polo',
    name: 'Polo caractérisé',
    description: 'Une tenue d’équipe soignée pour l’accueil, le service ou la vente.',
    action: 'Personnaliser mon polo',
    image: '/images/caracterise/atelier/maison-haf-polo.webp',
    thumbnail: '/images/caracterise/atelier/maison-haf-polo-mini.webp',
    alt: 'Polo bordeaux Maison HAF à manches courtes et logo doré',
    cutout: '/home-cutouts/polo.png',
  },
  {
    id: 'polo-ml',
    label: 'Polo manches longues',
    name: 'Polo manches longues caractérisé',
    description: 'Une tenue professionnelle à votre identité, idéale toute l’année.',
    action: 'Personnaliser mon polo manches longues',
    image: '/images/caracterise/atelier/polo-kik.webp',
    thumbnail: '/images/caracterise/atelier/polo-kik-mini.webp',
    alt: 'Polo noir KiK à manches longues et motifs jaunes',
    cutout: '/home-cutouts/polo.png',
  },
  {
    id: 'gilet',
    label: 'Gilet',
    name: 'Gilet caractérisé',
    description: 'Un gilet de travail multipoches pour vos équipes sur le terrain.',
    action: 'Personnaliser mon gilet',
    image: '/images/caracterise/atelier/gilet-noest.webp',
    thumbnail: '/images/caracterise/atelier/gilet-noest-mini.webp',
    alt: 'Gilet multipoches bleu nuit NOEST, de face et de dos',
    cutout: '/home-cutouts/gilet.png',
  },
] as const

export function caracteriseSimulationHref(product?: typeof CARACTERISE_PRODUCTS[number]['id']) {
  return product ? `/simulation?gamme=caracterise&product=${product}` : '/simulation?gamme=caracterise'
}
