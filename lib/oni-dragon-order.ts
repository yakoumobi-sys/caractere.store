import { ONI_DRAGON_EDITIONS, ONI_DRAGON_PRICE } from './oni-dragon'

function field(value: unknown, label: string, min: number, max: number) {
  if (typeof value !== 'string') throw new Error('Vérifiez : ' + label)
  const s = value.trim()
  if (s.length < min || s.length > max || /[\u0000-\u001f\u007f]/.test(s)) throw new Error('Vérifiez : ' + label)
  return s.replace(/\s+/g, ' ')
}

export function oniDragonOrder(input: Record<string, unknown>) {
  const id = field(input.request_id, 'référence', 36, 36)
  if (!/^[a-f\d]{8}-[a-f\d]{4}-4[a-f\d]{3}-[89ab][a-f\d]{3}-[a-f\d]{12}$/i.test(id)) throw new Error('Référence invalide.')
  const edition = ONI_DRAGON_EDITIONS.find(p => p.id === input.edition)
  if (!edition) throw new Error('Choisissez une version Dragon.')
  const telephone = field(input.telephone, 'téléphone', 8, 24).replace(/[ ().-]/g, '').replace(/^00/, '+').replace(/^0(?=\d{8,9}$)/, '+213')
  if (!/^\+[1-9]\d{7,14}$/.test(telephone)) throw new Error('Vérifiez votre numéro de téléphone.')
  const taille = field(input.taille, 'taille souhaitée', 1, 16).toUpperCase()
  if (!/^[A-Z0-9][A-Z0-9 .\/-]*$/.test(taille)) throw new Error('Indiquez votre taille souhaitée.')
  const wilaya = field(input.wilaya, 'wilaya', 2, 60)
  return {
    reference: 'ONI-' + id.toLowerCase(),
    produit: 'ONI DROP — ' + edition.name, couleur: 'Noir',
    quantite: 1, tailles: [taille], technique: 'À définir', urgent: false,
    nom_client: field(input.nom_client, 'nom', 2, 100),
    telephone, wilaya, entreprise: '', adresse: '', email: '',
    prix_unitaire: ONI_DRAGON_PRICE, prix_total: ONI_DRAGON_PRICE,
    notes: 'Demande de commande ONI DROP. Ensemble : 7 400 DA. Taille souhaitée : ' + taille + '. Disponibilité et frais de livraison à confirmer avant validation.',
  }
}
