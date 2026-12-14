
'use client'
import { useRef, useState, type FormEvent } from 'react'
import wilayas from '@/lib/data/wilayas.json'
import { ONI_SIZES, oniPrice, type OniProduct } from '@/lib/oni-dragon'
import styles from './collection.module.css'

export default function DragonOrder({ productId, productName, price, variants }: {
  productId: OniProduct['id']; productName: string; price: number | null; variants?: readonly { id: string; name: string }[]
}) {
  const pending = useRef(false)
  const id = useRef('')
  const lastPayload = useRef('')
  const [busy, setBusy] = useState(false)
  const [reference, setReference] = useState('')
  const [error, setError] = useState('')
  const quote = price === null

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (pending.current) return
    pending.current = true
    setBusy(true)
    setError('')
    try {
      const form = new FormData(e.currentTarget)
      const payload = {
        catalogue: 'oni-dragon', edition: productId,
        ...(variants ? { variant: form.get('variant') } : {}),
        taille: form.get('taille'), nom_client: form.get('nom_client'),
        telephone: form.get('telephone'), wilaya: form.get('wilaya'),
        commune: form.get('commune'), adresse: form.get('adresse'),
      }
      const serialized = JSON.stringify(payload)
      if (lastPayload.current !== serialized || !id.current) {
        id.current = crypto.randomUUID()
        lastPayload.current = serialized
      }
      const res = await fetch('/api/commandes', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, request_id: id.current }),
      })
      const json = await res.json()
      if (!res.ok || !json.success || typeof json.reference !== 'string') {
        setError(typeof json.error === 'string' ? json.error : 'La demande n’a pas été enregistrée. Réessaie.')
        return
      }
      setReference(json.reference)
    } catch {
      setError('Connexion interrompue. Réessaie sans modifier les champs pour éviter un doublon.')
    } finally {
      pending.current = false
      setBusy(false)
    }
  }

  return <section className={styles.editions} id="commande" aria-labelledby="order-title">
    <p className={styles.eyebrow}>{productName}</p>
    <h2 id="order-title">{quote ? 'Demander le prix et la disponibilité' : variants ? 'Commander ce hoodie' : 'Commander cet ensemble'}</h2>
    <p className={styles.orderInfo}>{quote ? 'Caractère te rappellera avec le prix et la disponibilité de ta taille.' : <><strong>{oniPrice(price)}</strong> hors livraison. Caractère te contactera pour confirmer la taille et les frais de livraison.</>} Aucun paiement sur le site.</p>
    <div className={styles.orderPanel}>
      {reference ? <div role="status">
        <strong>{quote ? 'Ta demande de prix est enregistrée.' : 'Ta demande de commande est enregistrée.'}</strong>
        <p className={styles.orderReference}>Référence : {reference}</p>
        <p>Notre équipe te recontactera au numéro indiqué.</p>
      </div> : <form method="post" action="/api/commandes" onSubmit={submit} aria-busy={busy}>
        <fieldset disabled={busy} className={styles.orderFields}>
          <legend>{variants ? 'Version, taille et coordonnées' : 'Taille et coordonnées'}</legend>
          {variants && <label>Version souhaitée<select name="variant" defaultValue="" required>
            <option value="" disabled>Choisir la version</option>
            {variants.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
          </select></label>}
          <label>Taille souhaitée<select name="taille" autoComplete="off" defaultValue="" required>
            <option value="" disabled>Choisir la taille</option>
            {ONI_SIZES.map(t => <option key={t} value={t}>{t}</option>)}
          </select></label>
          <label>Nom complet<input name="nom_client" maxLength={100} minLength={2} autoComplete="name" required /></label>
          <label>Numéro de téléphone<input name="telephone" type="tel" placeholder="Ex. 05 55 12 34 56" minLength={8} maxLength={24} autoComplete="tel" required /></label>
          <label>Wilaya<select name="wilaya" defaultValue="" autoComplete="address-level1" required>
            <option value="" disabled>Choisir la wilaya</option>
            {wilayas.map(w => <option key={w.code} value={w.name}>{String(w.code).padStart(2, '0')} · {w.name}</option>)}
          </select></label>
          <label>Commune<input name="commune" minLength={2} maxLength={80} autoComplete="address-level2" required /></label>
          <label>{quote ? 'Adresse (facultative)' : 'Adresse de livraison'}<input name="adresse" placeholder="Rue, numéro, quartier…" minLength={4} maxLength={250} autoComplete="street-address" required={!quote} /></label>
        </fieldset>
        <p className={styles.orderPrivacy}>Ces informations servent à traiter ta demande. <a href="/mentions-legales">Confidentialité</a>.</p>
        {error && <p role="alert" className={styles.orderError}>{error}</p>}
        <button className={styles.button} type="submit" disabled={busy}>{busy ? 'Enregistrement…' : quote ? 'Envoyer ma demande de prix' : 'Envoyer ma commande'}</button>
      </form>}
    </div>
  </section>
}
