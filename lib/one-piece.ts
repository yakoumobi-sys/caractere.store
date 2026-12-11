import wilayas from '@/lib/data/wilayas.json'

export const OP_PRICE = 3740
export const OP_DELIVERY_OUTSIDE_ALGER = 500
export const OP_SIZES = ['S', 'M', 'L', 'XL', 'XXL'] as const

export const OP_PERSOS = [
  { id: 'luffy', name: 'Luffy', tagline: 'Le chapeau de paille dans le dos. La cicatrice en X devant.', image: '/images/one-piece/luffy.webp' },
  { id: 'zoro', name: 'Zoro', tagline: 'Les trois sabres dans le dos. La cicatrice sur la poitrine.', image: '/images/one-piece/zoro.webp' },
  { id: 'barbe-blanche', name: 'Barbe Blanche', tagline: 'Le plus puissant. Pour ceux qui portent l’équipage sur leurs épaules.', image: null },
  { id: 'law', name: 'Trafalgar D. Water Law', tagline: 'Le sabre en travers du dos. « DEATH » sur la manche.', image: '/images/one-piece/law.webp' },
  { id: 'ace', name: 'Ace', tagline: 'Le collier rouge devant. Le chapeau dans le dos. « ACE » sur la manche.', image: '/images/one-piece/ace.webp' },
] as const

export type OpPersoId = (typeof OP_PERSOS)[number]['id']

export const OP_WILAYAS = (wilayas as { code: number; name: string }[]).map(w => w.name)

export function opDeliveryFee(wilaya: string) {
  return wilaya === 'Alger' ? 0 : OP_DELIVERY_OUTSIDE_ALGER
}

function field(value: unknown, label: string, min: number, max: number) {
  if (typeof value !== 'string') throw new Error('Vérifiez : ' + label)
  const s = value.trim().replace(/\s+/g, ' ')
  if (s.length < min || s.length > max || /[\u0000-\u001f\u007f]/.test(s)) throw new Error('Vérifiez : ' + label)
  return s
}

function tag(value: unknown) {
  return typeof value === 'string' && /^[a-z0-9_-]{1,64}$/i.test(value) ? value : null
}

/** Validation serveur : le prix et la livraison sont toujours recalculés ici. */
export function onePieceOrder(input: Record<string, unknown>) {
  const id = field(input.request_id, 'référence', 36, 36)
  if (!/^[a-f\d]{8}-[a-f\d]{4}-4[a-f\d]{3}-[89ab][a-f\d]{3}-[a-f\d]{12}$/i.test(id)) throw new Error('Référence invalide.')
  const perso = OP_PERSOS.find(p => p.id === input.perso)
  if (!perso) throw new Error('Choisis ton personnage.')
  const taille = field(input.taille, 'taille', 1, 4)
  if (!(OP_SIZES as readonly string[]).includes(taille)) throw new Error('Choisis ta taille.')
  const nom = field(input.nom, 'nom', 1, 80)
  const prenom = field(input.prenom, 'prénom', 1, 80)
  const telephone = field(input.telephone, 'téléphone', 9, 24).replace(/[ ().-]/g, '').replace(/^00/, '+').replace(/^0(?=\d{9}$)/, '+213')
  if (!/^\+[1-9]\d{7,14}$/.test(telephone)) throw new Error('Vérifie ton numéro de téléphone.')
  let email = ''
  if (typeof input.email === 'string' && input.email.trim()) {
    email = field(input.email, 'e-mail', 3, 254)
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Vérifie ton adresse e-mail.')
  }
  const wilaya = field(input.wilaya, 'wilaya', 2, 40)
  if (!OP_WILAYAS.includes(wilaya)) throw new Error('Choisis ta wilaya.')
  const commune = field(input.commune, 'commune', 2, 80)
  const adresse = field(input.adresse, 'adresse', 4, 250)
  const frais = opDeliveryFee(wilaya)
  return {
    reference: 'OP-' + id.toLowerCase(),
    produit: 'Hoodie One Piece — ' + perso.name, quantite: 1,
    nom_client: prenom + ' ' + nom, nom_famille: nom, prenom,
    telephone, email, entreprise: '',
    wilaya, commune, adresse: adresse + ', ' + commune + ', ' + wilaya,
    couleur: 'Noir', tailles: [taille], technique: 'DTF', position: 'Devant + dos + manche', urgent: false,
    mode_livraison: 'domicile', prix_unitaire: OP_PRICE, prix_total: OP_PRICE + frais,
    acquisition: tag(input.utm_source) ?? 'direct', campagne: tag(input.utm_campaign),
    notes: 'Collection One Piece : ' + perso.name + ' | Taille : ' + taille + ' | Livraison à domicile ' + wilaya + ' (' + (frais ? frais + ' DA' : 'gratuite') + ').',
  }
}
