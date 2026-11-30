'use client'

import Image from 'next/image'
import { FormEvent, useEffect, useRef, useState } from 'react'
import { CARACTERISE_PRODUCTS } from '@/lib/caracterise'
import styles from './CaracteriseHome.module.css'

export function ProductLink({ product, children, className }: { product: string; children: React.ReactNode; className: string }) {
  return <a className={className} href={'?produit=' + product + '#commande'} onClick={event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    window.dispatchEvent(new CustomEvent('choose-garment', { detail: product }))
    document.getElementById('commande')?.scrollIntoView({ block: 'start' })
    document.getElementById('quantite')?.focus({ preventScroll: true })
  }}>{children}</a>
}

function logoWhatsAppUrl(reference: string) {
  return 'https://wa.me/213557440522?text=' + encodeURIComponent('Bonjour Caractère, voici mon logo pour la simulation gratuite. Référence : ' + reference)
}

export default function OrderForm() {
  const [product, setProduct] = useState('')
  const [reference, setReference] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const pending = useRef(false)
  const key = useRef('')
  const confirmation = useRef<HTMLDivElement>(null)
  useEffect(() => {
    function choose(id: unknown) {
      if (!pending.current && CARACTERISE_PRODUCTS.some(p => p.id === id)) {
        setProduct(String(id))
        setReference('')
      }
    }
    choose(new URLSearchParams(location.search).get('produit'))
    const listener = (event: Event) => choose((event as CustomEvent).detail)
    window.addEventListener('choose-garment', listener)
    return () => window.removeEventListener('choose-garment', listener)
  }, [])
  useEffect(() => { if (reference) confirmation.current?.focus() }, [reference])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending.current) return
    const values = Object.fromEntries(new FormData(event.currentTarget))
    pending.current = true
    setBusy(true)
    setError('')
    try {
      if (!key.current) key.current = crypto.randomUUID()
      const params = new URLSearchParams(location.search)
      const response = await fetch('/api/commandes', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...values, quantite: Number(values.quantite), catalogue: 'caracterise',
          request_id: key.current, utm_source: params.get('utm_source'), utm_campaign: params.get('utm_campaign') }),
      })
      const result = await response.json()
      if (!response.ok || result.success !== true || typeof result.reference !== 'string') {
        throw new Error(result.error || 'Impossible de confirmer la réception. Réessayez.')
      }
      setReference(result.reference)
      key.current = ''
      window.location.assign(logoWhatsAppUrl(result.reference))
    } catch (problem) {
      setError(problem instanceof TypeError ? 'Connexion interrompue. Vos informations sont conservées sur cette page. Réessayez.' : problem instanceof Error ? problem.message : 'Enregistrement indisponible. Réessayez.')
    } finally {
      pending.current = false
      setBusy(false)
    }
  }

  return <section className={styles.order} id="commande" aria-labelledby="order-title">
    <div className={styles.wrap + ' ' + styles.orderLayout}>
      <div className={styles.orderIntro}>
        <p className={styles.eyebrow}>Simulation gratuite · Sans engagement</p>
        <h2 id="order-title">La tenue de <br />votre équipe<span>.</span></h2>
        <p>Choisissez votre modèle et la quantité. Notre atelier à Aïn Benian prépare une simulation avec votre logo, puis vous envoie le devis.</p>
        <p className={styles.assurance}>Vous validez le visuel et le prix avant la fabrication.</p>
      </div>
      {reference ? <div className={styles.orderCard} ref={confirmation} tabIndex={-1} role="status">
        <h3>Votre demande de commande est enregistrée.</h3>
        <p>Référence <strong className={styles.reference}>{reference}</strong></p>
        <p>Nous vous contacterons sur WhatsApp pour préparer votre simulation gratuite. Envoyez-nous votre logo dès maintenant pour avancer.</p>
        <a className={styles.button + ' ' + styles.whatsappCta} href={logoWhatsAppUrl(reference)} target="_blank" rel="noopener noreferrer">Envoyer mon logo sur WhatsApp</a>
        <a className={styles.underlink} href={'/suivi/' + reference}>Suivre ma commande</a>
      </div> : <form className={styles.orderCard} onSubmit={submit} method="post" action="/api/commandes">
        <fieldset disabled={busy} className={styles.fields}>
          <legend>Votre vêtement</legend>
          <div className={styles.choices}>{CARACTERISE_PRODUCTS.map(p => <label key={p.id} className={styles.choice}>
            <input type="radio" name="produit" value={p.id} required checked={product === p.id} onChange={() => setProduct(p.id)} />
            <Image src={p.thumbnail} width={112} height={82} sizes="100px" alt="" />
            <span>{p.label}</span>
          </label>)}</div>
          <label className={styles.field} htmlFor="quantite">Quantité de pièces
            <input id="quantite" name="quantite" type="number" min="1" max="100000" step="1" inputMode="numeric" placeholder="Ex. 25" required />
          </label>
        </fieldset>
        <fieldset disabled={busy} className={styles.fields}>
          <legend>Vos coordonnées</legend>
          <div className={styles.fieldGrid}>
            <label className={styles.fullField}>Nom complet<input name="nom_complet" autoComplete="name" maxLength={161} required /></label>
            <label className={styles.fullField}>Nom de l’entreprise<input name="entreprise" autoComplete="organization" maxLength={150} required /></label>
            <label className={styles.field}>Téléphone<input name="telephone" type="tel" autoComplete="tel" placeholder="05 55 00 00 00" maxLength={24} required /></label>
            <label className={styles.fullField}>Adresse<input name="adresse" autoComplete="street-address" placeholder="Rue, commune et wilaya" minLength={4} maxLength={250} required /></label>
            <label className={styles.field}>Adresse mail<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
          </div>
        </fieldset>
        <p className={styles.privacy}>Caractère utilise ces informations pour traiter votre commande. <a href="/mentions-legales" target="_blank" rel="noopener noreferrer">Conditions et confidentialité</a></p>
        <button className={styles.button + ' ' + styles.whatsappCta} type="submit" disabled={busy}>{busy ? 'Enregistrement…' : 'Valider et envoyer mon logo sur WhatsApp'}</button>
        {error && <p role="alert" className={styles.formError}>{error}</p>}
      </form>}
    </div>
  </section>
}
