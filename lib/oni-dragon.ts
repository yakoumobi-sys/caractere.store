
export const ONI_ROOT = '/caractere-collection'
export const ONI_DRAGON_PRICE = 7400
export const ONI_SIZES = ['S', 'M', 'L', 'XL', 'XXL'] as const
export const ONI_HOME_PHOTO = '/images/oni-drop/dragon-manche.jpg'
const image = (file: string, alt: string, width: number, height: number) => ({
  src: '/images/oni-drop/' + file + '.jpg', alt, width, height,
})
export const ONI_PRODUCTS = [
  { id: 'dragon-rouge', name: 'Dragon rouge', family: 'Dragon', price: ONI_DRAGON_PRICE,
    copy: 'Dragon argenté aux accents rouges sur la manche, soleil rouge et nuages sur le pantalon.',
    photos: [image('dragon-rouge', 'Ensemble Dragon rouge porté', 1024, 1536), image('dragon-manche', 'Détail de la manche Dragon rouge', 1152, 1536), image('dragon-profil', 'Vue de profil, manche et pantalon Dragon rouge', 1086, 1448)] },
  { id: 'dragon-monochrome', name: 'Dragon monochrome', family: 'Dragon', price: ONI_DRAGON_PRICE,
    copy: 'Dragon argenté sur la manche et motif lunaire sur le pantalon. Tout en noir et gris.',
    photos: [image('dragon-monochrome', 'Ensemble Dragon monochrome porté, manche et pantalon', 1086, 1448)] },
  { id: 'florale-rouge', name: 'Florale rouge', family: 'Florale', price: null,
    copy: 'Fleurs rouges sur la manche et la jambe, sur un ensemble noir à coupe ample.',
    photos: [image('fleurs-rouges', 'Ensemble Florale rouge porté', 1442, 2048), image('fleurs-rouges-detail', 'Hoodie et pantalon Florale rouge à plat', 1536, 2048)] },
  { id: 'florale-blanche', name: 'Florale blanche', family: 'Florale', price: null,
    copy: 'Fleurs blanches sur la manche et la jambe, sur un ensemble noir à coupe ample.',
    photos: [image('fleurs-blanches', 'Ensemble Florale blanche porté', 1442, 2048), image('fleurs-blanches-detail', 'Hoodie et pantalon Florale blanche à plat', 1536, 2048)] },
] as const
export type OniProduct = (typeof ONI_PRODUCTS)[number]
export const oniPrice = (price: number) => price.toLocaleString('fr-DZ') + ' DA'
