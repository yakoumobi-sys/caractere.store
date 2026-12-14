
export const ONI_ROOT = '/caractere-collection'
export const ONI_DRAGON_PRICE = 7400
export const ONI_SIZES = ['S', 'M', 'L', 'XL', 'XXL'] as const
export const ONI_HOME_PHOTO = '/images/oni-drop/dragon-manche.jpg'
const image = (file: string, alt: string, width: number, height: number) => ({
  src: '/images/oni-drop/' + file + '.jpg', alt, width, height,
})
export const COME_CLOSER_ID = 'come-closer'
export const COME_CLOSER_VARIANTS = [
  { id: 'vert', name: 'Vert · Get you closer', color: 'Vert', alt: 'Hoodie vert avec un message en anglais à l’intérieur du col' },
  { id: 'noir', name: 'Noir · You owe me a hug', color: 'Noir', alt: 'Hoodie noir avec un message surprise à l’intérieur du col' },
  { id: 'bleu', name: 'Bleu · Plot twist', color: 'Bleu', alt: 'Hoodie bleu avec un message imprimé à l’intérieur du col' },
  { id: 'darija', name: 'Vert · Message en darija', color: 'Vert', alt: 'Détail du message en darija à l’intérieur du hoodie vert' },
] as const
export const ONI_PRODUCTS = [
  { id: COME_CLOSER_ID, name: 'Hoodie Come Closer', family: 'Come Closer', price: 3500,
    copy: 'Un hoodie sobre, avec un message surprise à l’intérieur du col. Choisis la version que tu veux offrir ou garder pour toi.',
    photos: COME_CLOSER_VARIANTS.map(v => ({
      src: '/images/come-closer/' + v.id + '.webp', alt: v.alt, width: 900, height: 1200,
    })) },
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
