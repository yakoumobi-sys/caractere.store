'use client'

import Link from 'next/link'
import { CARACTERISE_PRODUCTS } from '@/lib/caracterise'
import { useEffect, useRef, useState } from 'react'
import { Brand, Icon } from '@/components/layout/Studio'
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
  const products = PRODUCTS
  const initialProduct = products.find(item => item.id === productId || item.id === PRODUCT_ALIASES[productId ?? ''])
  const [product, setProduct] = useState<string>(initialProduct?.label ?? (caracterise ? 'T-shirt' : 'Polo'))
  const selected = products.find(item => item.label === product) ?? products[0]
  const id = selected.id
  const signature = CARACTERISE_PRODUCTS.some(p => p.id === id) && caracterise
  const canPreview = ['polo','tshirt','casquette','hoodie','tote-bag'].includes(id)
  const hasCampaign = ['polo','tshirt','hoodie'].includes(id)
  const [placement, setPlacement] = useState('center')
  const position = ['polo','tshirt','hoodie'].includes(id) ? placement : 'center'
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
      setError('Votre logo doit peser 4 Mo maximum. Choisissez un fichier plus léger.'); return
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
    const request = signature
      ? 'Bonjour Caractère, je souhaite une simulation gratuite pour un vêtement caractérisé.'
      : 'Bonjour Caractère, je souhaite une simulation gratuite avec mon logo.'
    return [
      request,
      product && `Article : ${product}`,
      canPreview && preview && (position === 'heart' ? 'Emplacement souhaité : côté cœur' : 'Emplacement souhaité : au centre'),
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
      if (!(cause instanceof Error && cause.name === 'AbortError')) setShareNote('Le partage est indisponible ici. Utilisez le bouton WhatsApp. Le lien de votre logo sera inclus.')
    }
  }

  const examples = id === 'tshirt' ? [
    ['tshirt-yalidine', 'T-shirt rouge Yalidine vu de face et de dos'],
    ['saif-signature', 'T-shirt noir et or Saif Islam'],
    ['hichem-a51', 'T-shirt Hichem A51, face et dos'],
  ] : id === 'polo' ? [
    ['polo-maison-kesra','Polo vert Maison Kesra'],
    ['polo-kik','Polo noir et jaune KiK'],
    ['maison-haf-polo','Polo bordeaux Maison Haf'],
  ] : []
  const mockup = Boolean(preview && canPreview)
  const sample = 'image' in selected ? selected.image : selected.cutout

  return <div className={styles.page}>
    <header className={styles.header}>
      <Brand />
      <Link href="/produits">Catalogue <Icon name="corner" size={16}/></Link>
    </header>
    <main className={styles.layout}>
      <div className={styles.intro}>
        <p className={styles.tag}>Gratuit · Sans engagement</p>
        <h1>Votre simulation.</h1>
        <p>Ajoutez votre logo. Notre atelier vous propose un design sur WhatsApp avant fabrication.</p>
      </div>
      <figure className={styles.stage} aria-label="Aperçu du vêtement">
        {mockup ? <div className={styles.garment} data-product={id}>
          <img alt={product} src={'/images/studio/base-'+id+'.webp'}/>
          <img className={styles.print} data-placement={position} alt="Placement indicatif de votre logo" src={preview}/>
        </div> : hasCampaign ?
          <img className={styles.campaign} alt={product+' personnalisé'} src={'/images/studio/'+id+'.webp'}/> :
          <img className={sample ? styles.sample : styles.campaign} alt={sample ? product : 'Exemples de vêtements'} src={sample || '/images/campaign/hero.webp'}/>}
        <figcaption>{mockup ? 'Aperçu indicatif · Design à valider avec l’atelier' : sample ? 'Exemple · '+product : 'L’atelier vous conseille'}</figcaption>
      </figure>
      <form id="form-title" className={styles.form} onSubmit={send}>
        <fieldset disabled={busy} className={styles.fields}>
          <div className={styles.options}>
            <label>Vêtement
              <select value={product} required onChange={e => { setProduct(e.target.value); setPrepared(false); setShareNote('') }}>
                {products.map(item => <option key={item.id} value={item.label}>{item.label}</option>)}
              </select>
            </label>
            <label>Quantité <span>(facultatif)</span>
              <input type="number" min="1" max="100000" step="1" inputMode="numeric" placeholder="Ex. 20" value={quantity} onChange={e => { setQuantity(e.target.value); setPrepared(false) }}/>
            </label>
          </div>
          <label className={styles.upload} onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); chooseFile(e.dataTransfer.files[0]) }}>
            <input ref={input} type="file" accept="image/png,image/jpeg,image/webp,application/pdf,.png,.jpg,.jpeg,.webp,.pdf" onChange={e => { chooseFile(e.target.files?.[0]); e.target.value = '' }} aria-label="Ajouter votre logo" aria-describedby="file-help"/>
            {preview ? <img src={preview} alt="Votre logo" onError={() => setPreview('')}/> : <Icon name="upload" size={25}/>}
            <strong>{file ? file.name : 'Ajouter mon logo'}</strong>
            <span id="file-help">{file ? 'Appuyez pour changer de fichier' : 'PNG, JPG, WebP ou PDF · 4 Mo maximum'}</span>
          </label>
          {mockup && hasCampaign && <div className={styles.positions} role="group" aria-label="Position du logo">
            {['center','heart'].map(pos => <button key={pos} type="button" aria-pressed={pos===position} onClick={() => {setPlacement(pos);setPrepared(false)}}>
              {pos==='heart'?'Côté cœur':'Au centre'}
            </button>)}
          </div>}
          <p className={styles.hint}>En continuant, vous créez un lien vers votre logo. Confirmez l’envoi du message dans WhatsApp pour le partager avec l’atelier.</p>
          <button type="submit" className={styles.submit} aria-busy={busy}>{busy ? 'Préparation…' : 'Continuer sur WhatsApp'}<Icon name="arrow"/></button>
        </fieldset>
        {error && <div className={styles.error} role="alert">{error}</div>}
        {prepared && <div className={styles.ready} role="status">Votre message est prêt. <a href={whatsapp(logoUrl)}>Ouvrir WhatsApp</a></div>}
        {!prepared && <a className={styles.alternative} href={whatsapp()} onClick={() => trackSimulation('whatsapp_direct',{product})}>Joindre mon logo directement dans WhatsApp</a>}
        {file && canShare && <div className={styles.share}><button type="button" onClick={shareFile}>Partager le fichier original</button> avec Caractère au 0557 44 05 22.</div>}
        {shareNote && <p role="status" className={styles.hint}>{shareNote}</p>}
      </form>
    </main>
    {examples.length > 0 && <details className={styles.extras}>
      <summary>Voir des exemples de {product.toLowerCase()}s personnalisés</summary>
      <div>{examples.map(([name,alt]) => <img key={name} src={'/images/caracterise/atelier/'+name+'.webp'} alt={alt} loading="lazy"/>)}</div>
    </details>}
    <footer className={styles.footer}>
      <Link href="/#comparatif">Voir des exemples <Icon name="corner" size={16}/></Link>
      <Link href="/devis-express">Demander un devis <Icon name="corner" size={16}/></Link>
    </footer>
  </div>
}
