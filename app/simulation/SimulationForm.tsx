'use client'

import Link from 'next/link'
import { CARACTERISE_PRODUCTS } from '@/lib/caracterise'
import { useEffect, useRef, useState } from 'react'
import styles from './simulation.module.css'

const NUMBER = '213557440522'
const MAX_BYTES = 4 * 1024 * 1024
const TYPES = ['image/png', 'image/jpeg', 'image/webp', 'application/pdf']
const PRODUCTS = [
  ...CARACTERISE_PRODUCTS,
  { id: 'casquette', label: 'Casquette', cutout: '/home-cutouts/casquette.png' },
  { id: 'hoodie', label: 'Hoodie', cutout: '/home-cutouts/hoodie.png' },
  { id: 'tablier', label: 'Tablier', cutout: '/designer-mockups/tablier_new.png' },
  { id: 'tote-bag', label: 'Tote bag', cutout: '/home-cutouts/tote-bag.png' },
  { id: 'autre', label: 'Autre / À conseiller', cutout: '' },
] as const

const PRODUCT_ALIASES: Record<string, string> = {
  tshirt_oversized: 'tshirt',
  gilet_securite: 'gilet',
  totebag: 'tote-bag',
}

function trackSimulation(event: string, parameters: Record<string, string> = {}) {
  if (typeof window === 'undefined') return
  const pixel = (window as Window & { fbq?: (action: string, name: string, data?: Record<string, string>) => void }).fbq
  if (event === 'Lead') pixel?.('track', 'Lead', parameters)
  else pixel?.('trackCustom', event, parameters)
}

export default function SimulationForm({ productId, caracterise }: { productId?: string; caracterise: boolean }) {
  const products = caracterise ? CARACTERISE_PRODUCTS : PRODUCTS
  const initialProduct = products.find(item => item.id === productId || item.id === PRODUCT_ALIASES[productId ?? ''])
  const [product, setProduct] = useState<string>(initialProduct?.label ?? (caracterise ? 'T-shirt' : 'Polo'))
  const [example, setExample] = useState(0)
  const examples = [{name:'Ifri',file:'ifri'},{name:'El Mordjene',file:'el-mordjene'},{name:'Djezzy',file:'djezzy'},{name:'Tasty Crusty',file:'tasty'}]
  const selectedProduct = products.find(item => item.label === product)
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState('')
  const [quantity, setQuantity] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [logoUrl, setLogoUrl] = useState('')
  const [prepared, setPrepared] = useState(false)
  const [canShare, setCanShare] = useState(false)
  const [shareNote, setShareNote] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const requestLock = useRef(false)
  const reader = useRef<FileReader | null>(null)

  useEffect(() => () => reader.current?.abort(), [])
  useEffect(() => {
    try { setCanShare(Boolean(file && navigator.canShare?.({ files: [file] }))) }
    catch { setCanShare(false) }
  }, [file])

  function chooseFile(next?: File) {
    if (requestLock.current || !next) return
    reader.current?.abort()
    setError(''); setShareNote(''); setPrepared(false); setLogoUrl(''); setFile(null); setPreview('')
    if (!TYPES.includes(next.type) || !/\.(png|jpe?g|webp|pdf)$/i.test(next.name)) {
      setError('Choisissez un fichier PNG, JPG, WEBP ou PDF.'); return
    }
    if (!next.size || next.size > MAX_BYTES) {
      setError('Votre logo doit peser moins de 4 Mo. Choisissez un fichier plus léger.'); return
    }
    setFile(next)
    trackSimulation('logo_selected', { product })
    if (next.type.startsWith('image/')) {
      const nextReader = new FileReader()
      reader.current = nextReader
      nextReader.onload = () => setPreview(String(nextReader.result))
      nextReader.readAsDataURL(next)
    }
  }

  function message(url?: string) {
    const request = caracterise
      ? 'Bonjour Caractère, je souhaite une simulation gratuite pour un vêtement caractérisé.'
      : 'Bonjour Caractère, je souhaite une simulation gratuite avec mon logo.'
    return [
      request,
      product && `Article : ${product}`,
      quantity && `Quantité : ${quantity}`,
      url ? `Mon logo : ${url}` : 'Je vais joindre mon logo ici.',
    ].filter(Boolean).join('\n')
  }
  function whatsapp(url?: string) {
    return `https://wa.me/${NUMBER}?text=${encodeURIComponent(message(url))}`
  }

  async function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (requestLock.current) return
    if (!file) { setError('Ajoutez votre logo pour demander votre simulation.'); input.current?.focus(); return }
    trackSimulation('simulation_started', { product })
    requestLock.current = true; setBusy(true); setError('')
    try {
      let url = logoUrl
      if (!url) {
        const form = new FormData(); form.append('file', file)
        const controller = new AbortController()
        const timeout = window.setTimeout(() => controller.abort(), 30000)
        try {
          const response = await fetch('/api/upload-logo', { method: 'POST', body: form, signal: controller.signal })
          const data = await response.json()
          if (!response.ok || typeof data.url !== 'string') throw new Error(data.error || 'Le logo n’a pas pu être chargé. Réessayez.')
          const parsed = new URL(data.url)
          if (parsed.protocol !== 'https:' || !parsed.hostname.endsWith('.supabase.co')) throw new Error('Le lien du logo est invalide. Réessayez.')
          url = parsed.href
          setLogoUrl(url)
        } finally { window.clearTimeout(timeout) }
      }
      setPrepared(true)
      trackSimulation('logo_uploaded', { product })
      trackSimulation('Lead', { content_name: 'simulation_gratuite', product })
      window.setTimeout(() => window.location.assign(whatsapp(url)), 250)
    } catch (cause) {
      setError(cause instanceof Error && cause.name !== 'AbortError' && cause.name !== 'TypeError' ? cause.message : 'Connexion interrompue. Votre logo est toujours ici : réessayez ou contactez-nous directement.')
    } finally { requestLock.current = false; setBusy(false) }
  }

  async function shareFile() {
    if (!file) return
    setShareNote('')
    try {
      await navigator.share({ files: [file], title: 'Simulation gratuite Caractère', text: message().replace('Je vais joindre mon logo ici.', 'Mon logo est joint.') })
      setShareNote('Vérifiez l’envoi dans votre conversation WhatsApp avec Caractère.')
    } catch (cause) {
      if (!(cause instanceof Error && cause.name === 'AbortError')) setShareNote('Le partage est indisponible ici. Utilisez le bouton WhatsApp : le lien de votre logo sera inclus.')
    }
  }

  return (
    <main className={`${styles.page} ${caracterise ? `${styles.caracterise} ads-simulation` : ''}`}>
      <header className={styles.header}>
        <Link href="/" className={styles.brand} aria-label="Caractère, accueil">Caractère<span>®</span></Link>
        {caracterise ? <span className="ads-trust">Simulation gratuite · Sans engagement</span> : <Link href="/produits" className={styles.catalogue}>Voir les vêtements</Link>}
      </header>
      <div className={styles.layout}>
        <section className={styles.intro}>
          <p className={styles.badge}><span aria-hidden="true" />{caracterise ? "Le vêtement devient votre logo" : "Simulation gratuite"}</p>
          <h1>{caracterise ? "Votre logo mérite du caractère." : <>Votre logo mérite<br />du caractère.</>}</h1>
          <p className={styles.lead}>{caracterise ? "Ne portez pas simplement votre logo. Portez votre identité. Découvrez gratuitement à quoi pourrait ressembler votre tenue caractérisée." : <>Voyez votre logo sur nos vêtements<br className={styles.desktopBreak} /> avant de commander.</>}</p>
          {caracterise && <div className="ads-proof">
            <div className="ads-tabs" role="group" aria-label="Exemples de caractérisation">
              {examples.map((item, i) => <button type="button" key={item.file} aria-pressed={example === i} onClick={() => setExample(i)}>{item.name}</button>)}
            </div>
            <figure className="ads-comparison">
              <img src={'/images/caracterise/comparatifs/' + examples[example].file + '.webp'} alt={examples[example].name + ' : comparaison entre vêtement classique et caractérisé'} width={720} height={720} fetchPriority="high" />
              <figcaption>Concept créatif · Collaboration non officielle.</figcaption>
            </figure>
            <a className="ads-cta" href="#form-title">Je veux voir mon logo caractérisé <span aria-hidden="true">→</span></a>
            <p className="ads-assurance">Gratuit · Sans engagement · Dès 1 pièce</p>
          </div>}
          {!caracterise && selectedProduct?.cutout && <div className={styles.productStage}>
            <img src={selectedProduct.cutout} alt={`${selectedProduct.label} à personnaliser`} className={styles.polo} />
            <div className={styles.logoCard}>
              {preview ? <img src={preview} alt="Votre logo sélectionné" /> : <span>{file ? 'Votre logo PDF' : 'Votre logo ici'}</span>}
              <small>{file ? 'Logo sélectionné' : 'Et si on essayait ?'}</small>
            </div>
            <p className={styles.stageCaption}>La simulation sera préparée par notre équipe.</p>
          </div>}
        </section>
        <section className={styles.formPanel} aria-labelledby="form-title">
          <h2 id="form-title">{caracterise ? "Recevez votre simulation gratuite." : "On commence par votre logo."}</h2>
          <p className={styles.formIntro}>Choisissez votre vêtement et ajoutez votre logo. Notre équipe prépare votre design : vous le découvrez avant de commander.</p>
          {caracterise && <div className="ads-steps"><span><b>1</b> Votre vêtement</span><span><b>2</b> Votre logo</span><span><b>3</b> WhatsApp</span></div>}
          <form onSubmit={send}>
            <fieldset disabled={busy} className={styles.fields}>
              <div className={styles.options}>
                <label>Sur quel article ?
                  <select value={product} required onChange={event => { setProduct(event.target.value); setPrepared(false) }}>
                    {caracterise && <option value="" disabled>Choisir un vêtement</option>}
                    {products.map(item => <option key={item.id} value={item.label}>{item.label}</option>)}
                  </select>
                </label>
                <label>Quantité <span>(facultatif)</span><input type="number" min="1" max="100000" step="1" inputMode="numeric" placeholder="Ex. 20" value={quantity} onChange={event => { setQuantity(event.target.value); setPrepared(false) }} /></label>
              </div>
              <label className={styles.upload} onDragOver={event => event.preventDefault()} onDrop={event => { event.preventDefault(); chooseFile(event.dataTransfer.files[0]) }}>
                <input ref={input} type="file" accept="image/png,image/jpeg,image/webp,application/pdf,.png,.jpg,.jpeg,.webp,.pdf" onChange={event => { chooseFile(event.target.files?.[0]); event.target.value = '' }} aria-label="Ajouter votre logo" aria-describedby="file-help" />
                {preview ? <img src={preview} alt="Aperçu du logo ajouté" className={styles.thumbnail} /> : <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="M12 16V3m-5 5 5-5 5 5M4 15v5a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-5" /></svg>}
                <strong>{file ? file.name : 'Ajoutez votre logo'}</strong>
                <span id="file-help">{file ? 'Appuyez pour changer de fichier' : 'PNG, JPG, WEBP ou PDF · 4 Mo maximum'}</span>
              </label>
              <p className={styles.privacy}>En continuant, votre logo sera chargé pour que notre équipe puisse l’ouvrir depuis votre message WhatsApp.</p>
              <button type="submit" className={styles.submit} style={{background: "#16803d", color: "#fff"}} aria-busy={busy}>{busy ? 'Préparation de votre logo…' : 'Recevoir ma simulation gratuite sur WhatsApp'}</button>
            </fieldset>
            <p className={styles.hint}>Confirmez l’envoi dans WhatsApp pour que notre équipe reçoive votre demande.</p>
            {caracterise && <a className="ads-alternative" href={whatsapp()} onClick={() => trackSimulation("whatsapp_direct", { product })}>Pas de logo sous la main ? Envoyez-le directement sur WhatsApp.</a>}
            {error && <div className={styles.error} role="alert">{error}<a href={whatsapp()}>Contacter Caractère directement</a></div>}
            {prepared && <div className={styles.ready} role="status"><strong>Votre demande est prête.</strong><p>Si WhatsApp ne s’est pas ouvert, utilisez le lien ci-dessous. Le message reste à envoyer.</p><a href={whatsapp(logoUrl)}>Ouvrir WhatsApp Caractère</a></div>}
            {file && canShare && <div className={styles.fileShare}><button type="button" disabled={busy} onClick={shareFile}>Partager aussi le fichier image ou PDF</button><p>Choisissez WhatsApp, puis Caractère au 0557 44 05 22.</p></div>}
            {shareNote && <p role="status" className={styles.hint}>{shareNote}</p>}
          </form>
          <div className={styles.reassurance}><span>Gratuit</span><span>Sans engagement</span><span>Dès 1 pièce</span></div>
        </section>
      </div>
      {caracterise && <section className="ads-faq" aria-label="Questions fréquentes">
        <h2>Avant de commander, voyez la différence.</h2>
        <details><summary>La simulation est-elle vraiment gratuite ?</summary><p>Oui. Vous découvrez une proposition de design sans engagement avant de décider de commander.</p></details>
        <details><summary>Est-ce possible pour une seule pièce ?</summary><p>Oui, nous proposons la personnalisation dès une pièce.</p></details>
        <details><summary>Comment connaître le prix ?</summary><p>Notre équipe vous communique le prix selon le vêtement, le design et la quantité après votre demande.</p></details>
        <a className="ads-cta" href="#form-title">Voir mon logo caractérisé gratuitement →</a>
      </section>}
      <style jsx global>{`
        .ads-simulation{--c-bg:#f7f8fa;--c-text:#111b37;--c-text-dim:#475569;--c-accent:#087da6;--c-line:#e4e8ee;background:#f7f8fa;color:#111b37}
        .ads-simulation header{padding-top:16px;padding-bottom:16px}
        .ads-trust{font-size:11px;font-weight:600;text-align:right;color:#475569;max-width:145px}
        .ads-simulation h1{max-width:unset!important;font-weight:800!important;letter-spacing:-.045em!important}
        .ads-simulation section[aria-labelledby="form-title"]{background:#fff;border:1px solid #e4e8ee;box-shadow:0 12px 40px #1427490a}
        .ads-proof{margin-top:18px;max-width:520px}
        .ads-tabs{display:flex;gap:6px;overflow-x:auto;padding:2px 0 8px}
        .ads-tabs button{white-space:nowrap;border:1px solid #d9e0e8;border-radius:999px;padding:9px 12px;font-size:12px;color:#334155;background:#fff;cursor:pointer;min-height:40px}
        .ads-tabs button[aria-pressed="true"]{background:#111b37;border-color:#111b37;color:#fff;font-weight:700}
        .ads-comparison{margin:0}
        .ads-comparison img{display:block;width:100%;height:auto;max-height:380px;object-fit:contain;background:#fff;border-radius:14px}
        .ads-comparison figcaption{font-size:10px;color:#64748b;text-align:center;margin:7px 0 12px}
        .ads-cta{display:flex;align-items:center;justify-content:center;gap:10px;background:#16803d;color:#fff!important;font-size:15px;font-weight:750;padding:15px 14px;min-height:50px;border-radius:12px;text-decoration:none;text-align:center}
        .ads-assurance{text-align:center;font-size:12px;color:#475569;margin:9px 0}
        .ads-steps{display:flex;flex-wrap:wrap;gap:12px;margin:0 0 17px;font-size:11px;color:#475569}
        .ads-steps b{display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;border-radius:50%;background:#e8f4eb;color:#166534;margin-right:3px}
        .ads-simulation fieldset>label{margin-top:16px;background:#f1f8f3;border-color:#8bbd98}
        .ads-simulation fieldset>div:first-child{margin-top:0}
        .ads-simulation button[type="submit"]{min-height:58px;padding:12px 15px;line-height:1.3}
        .ads-alternative{display:block;text-align:center;font-size:12px;color:#166534;text-decoration:underline;margin:14px 0}
        .ads-faq{max-width:740px;margin:40px auto 0}
        .ads-faq h2{font-size:24px;font-weight:750;line-height:1.2;margin:0 0 16px}
        .ads-faq details{border-bottom:1px solid #e4e8ee;padding:14px 0}
        .ads-faq summary{font-size:14px;font-weight:650;cursor:pointer}
        .ads-faq details p{font-size:14px;line-height:1.6;color:#475569;margin:10px 0 0}
        .ads-faq .ads-cta{margin-top:20px}
        .ads-simulation #form-title{scroll-margin-top:24px}
        @media(max-width:760px){.ads-simulation{padding-left:16px;padding-right:16px}.ads-simulation header+div{margin-top:22px;gap:19px}.ads-simulation h1{font-size:clamp(33px,8.5vw,42px)!important}.ads-simulation header+div>section:first-child>p{margin-top:9px;margin-bottom:9px}.ads-proof{margin-top:12px}.ads-comparison img{max-height:285px}.ads-simulation section[aria-labelledby="form-title"]{padding:20px 16px}.ads-simulation .ads-faq{margin-top:28px}}
      `}</style>
      <footer className={styles.footer}><p>Votre logo. Nos vêtements. Votre caractère.</p><span>Aïn Benian, Alger</span></footer>
    </main>
  )
}
