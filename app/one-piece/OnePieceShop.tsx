'use client'

import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import Image from 'next/image'
import wilayas from '@/lib/data/wilayas.json'
import communes from '@/lib/data/communes.json'
import { OP_PERSOS, OP_PRICE, OP_SIZES, opDeliveryFee, type OpPersoId } from '@/lib/one-piece'

declare global { interface Window { fbq?: (...args: unknown[]) => void } }

const money = (n: number) => n.toLocaleString('fr-FR').replace(/ | /g, ' ') + ' DA'
const RED = '#e0301e'
const input = 'mt-1.5 w-full rounded-xl border border-white/15 bg-[#1a1716] px-4 py-3.5 text-base text-[#f5efe6] placeholder:text-[#7d736b] outline-none transition focus:border-[#e0301e] focus:ring-2 focus:ring-[#e0301e]/40'
const label = 'block text-sm font-semibold text-[#d9cfc4]'
const track = (event: string, data?: Record<string, unknown>) => { try { window.fbq?.('track', event, data) } catch { /* pixel absent */ } }

export default function OnePieceShop() {
  const [perso, setPerso] = useState<OpPersoId>('luffy')
  const [taille, setTaille] = useState('')
  const [wilaya, setWilaya] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState<{ reference: string; total: number; perso: string; taille: string } | null>(null)
  const [showBar, setShowBar] = useState(false)
  const key = useRef('')
  const pending = useRef(false)
  const started = useRef(false)
  const formRef = useRef<HTMLFormElement>(null)

  const current = OP_PERSOS.find(p => p.id === perso)!
  const fee = wilaya ? opDeliveryFee(wilaya) : null
  const total = OP_PRICE + (fee ?? 0)
  const code = (wilayas as { code: number; name: string }[]).find(w => w.name === wilaya)?.code
  const communeList = useMemo(() => code ? (communes as { name: string; wilayaCode: number }[]).filter(c => c.wilayaCode === code).map(c => c.name).sort((a, b) => a.localeCompare(b, 'fr')) : [], [code])

  useEffect(() => { track('ViewContent', { content_name: 'Hoodie One Piece', value: OP_PRICE, currency: 'DZD' }) }, [])
  useEffect(() => {
    const el = document.getElementById('commande')
    if (!el || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(([e]) => setShowBar(!e.isIntersecting && e.boundingClientRect.top > 0), { threshold: 0 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  useEffect(() => {
    const pick = (e: Event) => { const id = (e as CustomEvent<string>).detail; if (OP_PERSOS.some(p => p.id === id)) setPerso(id as OpPersoId) }
    window.addEventListener('op:perso', pick)
    return () => window.removeEventListener('op:perso', pick)
  }, [])

  function start() { if (!started.current) { started.current = true; track('InitiateCheckout', { value: OP_PRICE, currency: 'DZD' }) } }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (pending.current) return
    if (!taille) { setError('Choisis ta taille.'); document.getElementById('op-taille')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return }
    const data = Object.fromEntries(new FormData(e.currentTarget))
    const params = new URLSearchParams(window.location.search)
    pending.current = true; setBusy(true); setError('')
    try {
      if (!key.current) key.current = crypto.randomUUID()
      const res = await fetch('/api/commandes', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, catalogue: 'one-piece', request_id: key.current, perso, taille, utm_source: params.get('utm_source') ?? undefined, utm_campaign: params.get('utm_campaign') ?? undefined }),
      })
      const result = await res.json().catch(() => ({}))
      if (!res.ok || result.success !== true || typeof result.reference !== 'string') throw new Error(result.error || 'Impossible d’enregistrer la commande. Réessaie.')
      track('Purchase', { value: total, currency: 'DZD', content_name: 'Hoodie One Piece — ' + current.name })
      setDone({ reference: result.reference, total, perso: current.name, taille })
      document.getElementById('commande')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    } catch (err) {
      setError(err instanceof TypeError ? 'Connexion interrompue. Réessaie sans fermer la page.' : err instanceof Error ? err.message : 'Une erreur est survenue.')
    } finally { pending.current = false; setBusy(false) }
  }

  if (done) return <section id="commande" className="scroll-mt-20 px-4 py-14 sm:px-8">
    <div role="status" className="mx-auto max-w-xl rounded-[28px] border border-white/10 bg-[#161312] p-7 text-center sm:p-10">
      <p className="text-5xl" aria-hidden="true">🏴‍☠️</p>
      <h2 className="mt-4 text-3xl font-black uppercase tracking-tight" style={{ fontFamily: 'var(--font-display)' }}>Bienvenue dans l’équipage !</h2>
      <p className="mt-3 text-[#cfc5ba]">Ton hoodie <strong className="text-white">{done.perso}</strong> taille <strong className="text-white">{done.taille}</strong> est réservé.</p>
      <p className="mt-1 text-[#cfc5ba]">Total : <strong className="text-white">{money(done.total)}</strong> · livraison à domicile.</p>
      <p className="mt-5 text-sm text-[#9d9289]">Notre équipe t’appelle pour confirmer avant l’envoi. Garde ton téléphone allumé.</p>
      <p className="mt-2 break-all text-xs text-[#7d736b]">Référence : {done.reference}</p>
      <a className="mt-6 inline-flex min-h-[52px] items-center justify-center rounded-full bg-[#25D366] px-6 font-bold text-white" href={'https://wa.me/213784463207?text=' + encodeURIComponent('Salut Caractère, je confirme ma commande hoodie One Piece ' + done.perso + ' (' + done.taille + '). Réf : ' + done.reference)} target="_blank" rel="noopener noreferrer">Confirmer sur WhatsApp</a>
    </div>
  </section>

  return <>
    <section id="commande" className="scroll-mt-16 px-4 pb-16 pt-10 sm:px-8 md:pt-16">
      <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1.05fr_.95fr] lg:gap-10">
        {/* Visuel du perso choisi */}
        <div className="lg:sticky lg:top-20 lg:self-start">
          <div className="relative overflow-hidden rounded-[26px] bg-[#8f8a86]">
            {current.image
              ? <Image key={current.id} src={current.image} alt={'Hoodie ' + current.name + ' — devant et dos'} width={1200} height={902} sizes="(max-width:1024px) 100vw, 55vw" className="h-auto w-full" priority={current.id === 'luffy'} />
              : <div className="grid aspect-[4/3] place-items-center bg-[radial-gradient(circle_at_50%_40%,#3a2a24,#0c0a09_70%)] p-8 text-center">
                  <div><p className="text-[clamp(2.4rem,7vw,4.5rem)] font-black uppercase leading-[.9] tracking-tight" style={{ fontFamily: 'var(--font-display)' }}>Barbe<br />Blanche</p><p className="mt-4 text-sm text-[#cfc5ba]">Hoodie noir · photo bientôt en ligne</p></div>
                </div>}
            <span className="absolute left-3 top-3 rounded-full bg-black/70 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-white backdrop-blur">Devant · Dos{current.id === 'ace' || current.id === 'law' ? ' · Manche' : ''}</span>
          </div>
          <p className="mt-3 px-1 text-sm text-[#b8ada3]">{current.tagline}</p>
        </div>

        {/* Formulaire */}
        <form ref={formRef} onSubmit={submit} onFocus={start} className="grid gap-7 rounded-[26px] border border-white/10 bg-[#141110] p-4 sm:p-6">
          <div>
            <p className="text-xs font-black uppercase tracking-[.2em]" style={{ color: RED }}>Hoodie One Piece</p>
            <h2 className="mt-1 text-3xl font-black uppercase leading-none tracking-tight sm:text-4xl" style={{ fontFamily: 'var(--font-display)' }}>{current.name}</h2>
            <p className="mt-2 flex items-baseline gap-2"><strong className="text-3xl font-black">{money(OP_PRICE)}</strong><span className="text-sm text-[#b8ada3]">· livraison gratuite à Alger</span></p>
          </div>

          <fieldset disabled={busy}>
            <legend className="mb-3 text-lg font-black">1. Ton perso</legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {OP_PERSOS.map(p => <label key={p.id} className="relative flex cursor-pointer items-center gap-2.5 rounded-2xl border border-white/12 bg-[#1a1716] p-2 pr-3 transition has-[:checked]:border-[#e0301e] has-[:checked]:bg-[#2a1512] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#e0301e]">
                <input type="radio" name="perso_ui" value={p.id} checked={perso === p.id} onChange={() => { setPerso(p.id); setError('') }} className="sr-only" />
                <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-[#8f8a86]">
                  {p.image ? <Image src={p.image} alt="" fill sizes="48px" className="object-cover" style={{ transform: 'scale(2.1)', transformOrigin: '26% 42%' }} /> : <span className="grid h-full w-full place-items-center bg-[#2b201c] text-[10px] font-black uppercase leading-tight text-[#e8b54a]">BB</span>}
                </span>
                <span className="text-sm font-bold leading-tight">{p.id === 'law' ? 'Law' : p.name}</span>
              </label>)}
            </div>
          </fieldset>

          <fieldset id="op-taille" disabled={busy} className="scroll-mt-24">
            <legend className="mb-3 text-lg font-black">2. Ta taille</legend>
            <div className="grid grid-cols-5 gap-2">
              {OP_SIZES.map(s => <label key={s} className="cursor-pointer">
                <input type="radio" name="taille_ui" value={s} checked={taille === s} onChange={() => { setTaille(s); setError('') }} className="peer sr-only" />
                <span className="grid h-12 place-items-center rounded-xl border border-white/12 bg-[#1a1716] font-black transition peer-checked:border-[#e0301e] peer-checked:bg-[#e0301e] peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-[#e0301e]">{s}</span>
              </label>)}
            </div>
            <p className="mt-2 text-xs text-[#9d9289]">Coupe streetwear. Un doute sur la taille ? <a className="font-bold text-[#25D366] underline" href={'https://wa.me/213784463207?text=' + encodeURIComponent('Salut Caractère, j’ai une question sur la taille du hoodie One Piece.')} target="_blank" rel="noopener noreferrer">Écris-nous sur WhatsApp</a>.</p>
          </fieldset>

          <fieldset disabled={busy} className="grid gap-4">
            <legend className="mb-3 text-lg font-black">3. Tes coordonnées</legend>
            <div className="grid grid-cols-2 gap-3">
              <label className={label}>Prénom<input name="prenom" autoComplete="given-name" required maxLength={80} className={input} placeholder="Prénom" /></label>
              <label className={label}>Nom<input name="nom" autoComplete="family-name" required maxLength={80} className={input} placeholder="Nom" /></label>
            </div>
            <label className={label}>Téléphone<input name="telephone" type="tel" inputMode="tel" autoComplete="tel" required minLength={9} maxLength={24} className={input} placeholder="05 55 00 00 00" /></label>
            <label className={label}>E-mail <span className="font-normal text-[#7d736b]">(facultatif, pour recevoir ta confirmation)</span><input name="email" type="email" inputMode="email" autoComplete="email" maxLength={254} className={input} placeholder="toi@email.com" /></label>
          </fieldset>

          <fieldset disabled={busy} className="grid gap-4">
            <legend className="mb-1 text-lg font-black">4. Livraison à domicile</legend>
            <p className="-mt-1 text-xs text-[#9d9289]">Livraison uniquement à domicile · Gratuite à Alger · 500 DA dans les autres wilayas.</p>
            <label className={label}>Wilaya
              <select name="wilaya" required value={wilaya} onChange={e => setWilaya(e.target.value)} className={input}>
                <option value="" disabled>Choisir ta wilaya</option>
                {(wilayas as { code: number; name: string }[]).map(w => <option key={w.code} value={w.name}>{String(w.code).padStart(2, '0')} — {w.name}{w.name === 'Alger' ? ' (gratuit)' : ''}</option>)}
              </select>
            </label>
            <label className={label}>Commune
              {communeList.length
                ? <select key={wilaya} name="commune" required defaultValue="" className={input}><option value="" disabled>Choisir ta commune</option>{communeList.map(c => <option key={c}>{c}</option>)}</select>
                : <input name="commune" required minLength={2} maxLength={80} disabled={!wilaya} className={input + ' disabled:opacity-50'} placeholder={wilaya ? 'Ta commune' : 'Choisis d’abord ta wilaya'} />}
            </label>
            <label className={label}>Adresse<input name="adresse" autoComplete="street-address" required minLength={4} maxLength={250} className={input} placeholder="Quartier, rue, n° de bâtiment / maison" /></label>
          </fieldset>

          <div className="rounded-2xl bg-[#f5efe6] p-5 text-[#141110]" aria-live="polite">
            <div className="flex justify-between text-sm"><span>Hoodie {current.id === 'law' ? 'Law' : current.name}{taille ? ' · ' + taille : ''}</span><strong>{money(OP_PRICE)}</strong></div>
            <div className="mt-2 flex justify-between text-sm"><span>Livraison à domicile{wilaya ? ' · ' + wilaya : ''}</span><strong>{fee === null ? 'Choisis ta wilaya' : fee === 0 ? 'Gratuite' : money(fee)}</strong></div>
            <div className="mt-4 flex items-center justify-between border-t border-black/15 pt-4"><span className="font-bold">Total</span><strong className="text-3xl font-black">{money(total)}</strong></div>
          </div>

          <button type="submit" disabled={busy} className="min-h-[60px] rounded-full px-6 text-lg font-black uppercase tracking-wide text-white shadow-[0_10px_30px_-8px_rgba(224,48,30,.7)] transition hover:brightness-110 disabled:opacity-60" style={{ background: RED, fontFamily: 'var(--font-display)' }}>
            {busy ? 'Enregistrement…' : 'Je commande · ' + money(total)}
          </button>
          {error && <p role="alert" className="-mt-3 text-center text-sm font-bold text-[#ff6b5b]">{error}</p>}
          <p className="-mt-3 text-center text-xs text-[#7d736b]">On t’appelle pour confirmer avant l’envoi. <a href="/mentions-legales" className="underline">Confidentialité</a></p>
        </form>
      </div>
    </section>

    {/* Barre d’achat mobile */}
    <div className={'fixed inset-x-0 bottom-0 z-[95] border-t border-white/10 bg-[#0c0a09]/95 px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 backdrop-blur transition-transform duration-300 lg:hidden ' + (showBar ? 'translate-y-0' : 'translate-y-full')}>
      <a href="#commande" className="flex min-h-[54px] items-center justify-between gap-3 rounded-full px-6 font-black uppercase text-white" style={{ background: RED, fontFamily: 'var(--font-display)' }}>
        <span>Je veux mon hoodie</span><span>{money(OP_PRICE)}</span>
      </a>
    </div>
  </>
}
