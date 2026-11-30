import { CARACTERISE_PRODUCTS } from './caracterise'

function field(value: unknown, label: string, min: number, max: number) {
  if (typeof value !== 'string') throw new Error('Vérifiez le champ « ' + label + ' ».')
  const text = value.trim()
  if (text.length < min || text.length > max || /[\u0000-\u001f\u007f]/.test(text)) {
    throw new Error('Vérifiez le champ « ' + label + ' ».')
  }
  return text
}

function tag(value: unknown) {
  return typeof value === 'string' && /^[a-z0-9_-]{1,64}$/i.test(value) ? value : null
}

export function characterisedOrder(input: Record<string, unknown>) {
  const product = CARACTERISE_PRODUCTS.find(p => p.id === input.produit)
  if (!product) throw new Error('Choisissez un vêtement.')
  const qty = input.quantite
  if (typeof qty !== 'number' || !Number.isSafeInteger(qty) || qty < 1 || qty > 100000) {
    throw new Error('Indiquez une quantité entre 1 et 100 000 pièces.')
  }
  const id = field(input.request_id, 'référence', 36, 36)
  if (!/^[a-f\d]{8}-[a-f\d]{4}-4[a-f\d]{3}-[89ab][a-f\d]{3}-[a-f\d]{12}$/i.test(id)) throw new Error('Référence invalide.')
  const fullName = input.nom_complet === undefined ? null : field(input.nom_complet, 'nom complet', 1, 161)
  const family = fullName ? null : field(input.nom, 'nom', 1, 80)
  const first = fullName ? null : field(input.prenom, 'prénom', 1, 80)
  const company = field(input.entreprise, 'entreprise', 1, 150)
  const address = field(input.adresse, 'adresse', 4, 250)
  const email = field(input.email, 'e-mail', 3, 254)
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Vérifiez votre adresse e-mail.')
  const number = field(input.telephone, 'téléphone', 9, 24).replace(/[ ().-]/g, '')
  const phone = number.replace(/^00/, '+').replace(/^0(?=\d{8,9}$)/, '+213')
  if (!/^\+[1-9]\d{7,14}$/.test(phone)) throw new Error('Vérifiez le téléphone et son indicatif.')
  return {
    reference: 'CC-' + id.toLowerCase(), nom_client: fullName ?? (first + ' ' + family),
    nom_famille: family, prenom: first, entreprise: company, adresse: address,
    email, telephone: phone, produit: product.name, quantite: qty,
    acquisition: tag(input.utm_source) ?? 'direct', campagne: tag(input.utm_campaign),
    couleur: 'À définir', technique: 'À définir', tailles: [],
    prix_total: null, prix_unitaire: null, notes: 'Vêtement caractérisé · Simulation et devis à valider avant fabrication.',
  }
}

export function displayOrderTotal(reference: string, amount: number | null) {
  if (reference.startsWith('CC-') && !amount) return 'Sur devis'
  return (amount || 0).toLocaleString('fr-FR') + ' DA'
}
