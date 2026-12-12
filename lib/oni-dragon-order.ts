import wilayas from './data/wilayas.json'
import { ONI_PRODUCTS, ONI_SIZES } from './oni-dragon'

function field(value: unknown, label: string, min: number, max: number) {
  if (typeof value !== 'string') throw new Error('Vérifiez : ' + label)
  const s = value.trim()
  if (s.length < min || s.length > max || /[\u0000-\u001f\u007f]/.test(s)) throw new Error('Vérifiez : ' + label)
  return s.replace(/\s+/g, ' ')
}

export function oniDragonOrder(input: Record<string, unknown>) {
  const id = field(input.request_id, 'référence', 36, 36)
  if (!/^[a-f\d]{8}-[a-f\d]{4}-4[a-f\d]{3}-[89ab][a-f\d]{3}-[a-f\d]{12}$/i.test(id)) throw new Error('Référence invalide.')
  const product = ONI_PRODUCTS.find(p => p.id === input.edition)
  if (!product) throw new Error('Choisissez un modèle ONI DROP.')
  const telephone = field(input.telephone, 'téléphone', 8, 24).replace(/[ ().-]/g, '').replace(/^00/, '+').replace(/^0(?=\d{8,9}$)/, '+213')
  if (!/^\+[1-9]\d{7,14}$/.test(telephone)) throw new Error('Vérifiez votre numéro de téléphone.')
  const taille = field(input.taille, 'taille souhaitée', 1, 4).toUpperCase()
  if (!ONI_SIZES.some(t => t === taille)) throw new Error('Choisissez votre taille.')
  const wilaya = field(input.wilaya, 'wilaya', 2, 60)
  if (!wilayas.some(w => w.name === wilaya)) throw new Error('Choisissez votre wilaya.')
  const commune = field(input.commune, 'commune', 2, 80)
  const quote = product.price === null
  const rawAddress = quote && (input.adresse == null || input.adresse === '') ? '' : field(input.adresse, 'adresse de livraison', 4, 250)
  const adresse = rawAddress ? [rawAddress, commune, wilaya].join(', ') : ''
  return {
    reference: 'ONI-' + id.toLowerCase(),
    produit: 'ONI DROP — ' + product.name, couleur: 'Noir',
    quantite: 1, tailles: [taille], technique: 'À définir', urgent: false,
    nom_client: field(input.nom_client, 'nom', 2, 100),
    telephone, wilaya, commune, entreprise: '', adresse, email: '',
    mode_livraison: 'domicile', prix_unitaire: product.price, prix_total: product.price,
    notes: (quote ? 'Demande de prix ONI DROP, pas une vente. ' : 'Commande ONI DROP : 7 400 DA hors livraison. ')
      + 'Taille souhaitée : ' + taille + '. Disponibilité et frais de livraison à confirmer avant validation.',
  }
}
