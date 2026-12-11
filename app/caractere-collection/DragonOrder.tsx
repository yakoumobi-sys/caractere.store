'use client'

import { useRef, useState, type FormEvent } from 'react'
import { ONI_DRAGON_EDITIONS, ONI_DRAGON_PRICE } from '@/lib/oni-dragon'
import styles from './collection.module.css'

export default function DragonOrder() {
  const pending = useRef(false)
  const id = useRef('')
  const [busy, setBusy] = useState(false)
  const [reference, setReference] = useState('')
  const [error, setError] = useState('')
  const price = ONI_DRAGON_PRICE.toLocaleString('fr-DZ') + ' DA'

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (pending.current) return
    pending.current = true
    setBusy(true)
    setError('')
    try {
      const data = new FormData(e.currentTarget)
      id.current ||= crypto.randomUUID()
      const res = await fetch('/api/commandes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          catalogue: 'oni-dragon', request_id: id.current, edition: data.get('edition'),
          taille: data.get('taille'), nom_client: data.get('nom_client'),
          telephone: data.get('telephone'), wilaya: data.get('wilaya'),
        }),
      })
      const json = await res.json()
      if (res.status === 409) id.current = ''
      if (!res.ok || !json.success || typeof json.reference !== 'string') {
        setError(typeof json.error === 'string' ? json.error : 'La demande n’a pas été enregistrée. Réessaie.')
        return
      }
      setReference(json.reference)
    } catch {
      setError('Connexion interrompue. Tu peux réessayer sans ressaisir tes informations.')
    } finally {
      pending.current = false
      setBusy(false)
    }
  }

  return (
    <section className={styles.editions} id="commande-dragon" aria-labelledby="order-title">
      <p className={styles.eyebrow}>02 / Demande de commande</p>
      <h2 id="order-title">Ensemble Dragon.</h2>
      <p className={styles.orderInfo}><strong>{price}</strong> pour le hoodie zippé et le pantalon. Taille, disponibilité et livraison à confirmer par Caractère. Aucun paiement sur cette page.</p>
      <div className={styles.orderPanel}>
        {reference ? <div role="status">
          <strong>Ta demande est enregistrée.</strong>
          <p className={styles.orderReference}>Référence : {reference}</p>
          <p>Caractère te recontactera pour confirmer la taille, la disponibilité et le coût de la livraison.</p>
        </div> : <form onSubmit={submit} aria-busy={busy}>
          <fieldset disabled={busy} className={styles.orderFields}>
            <legend>Ton ensemble et tes coordonnées</legend>
            <label>Version<select name="edition" defaultValue="" required>
              <option value="" disabled>Choisir une version</option>
              {ONI_DRAGON_EDITIONS.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select></label>
            <label>Taille souhaitée<input name="taille" maxLength={16} placeholder="Ex. M" required /></label>
            <label>Nom complet<input name="nom_client" maxLength={100} minLength={2} autoComplete="name" required /></label>
            <label>Téléphone<input name="telephone" type="tel" minLength={8} maxLength={24} autoComplete="tel" required /></label>
            <label>Wilaya<input name="wilaya" minLength={2} maxLength={60} autoComplete="address-level1" required /></label>
          </fieldset>
          <p className={styles.orderPrivacy}>Ces informations servent à traiter ta demande. <a href="/mentions-legales">Confidentialité</a>.</p>
          {error && <p role="alert" className={styles.orderError}>{error}</p>}
          <button className={styles.button} type="submit" disabled={busy}>{busy ? 'Enregistrement…' : 'Envoyer ma demande'}</button>
        </form>}
      </div>
    </section>
  )
}
