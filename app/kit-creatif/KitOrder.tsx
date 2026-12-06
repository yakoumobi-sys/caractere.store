'use client'

import { useState, useRef, type FormEvent } from 'react'

const options = [{id:'alphabet',label:'Alphabet',desc:'Compose ton prénom, ton message ou tes mots préférés.'},{id:'chat',label:'Chats',desc:'Décore ton T-shirt avec des petits chats à placer où tu veux.'}]
const inputClass = 'mt-2 w-full rounded-xl border border-[#c9beb2] bg-white px-4 py-3 text-[#211e1b] outline-none focus:ring-2 focus:ring-[#b93723]'
const choiceClass = 'flex cursor-pointer items-center gap-3 rounded-xl border border-[#c9beb2] bg-white p-4 has-[:checked]:border-[#b93723] has-[:checked]:ring-1 has-[:checked]:ring-[#b93723]'
const money = (n:number) => n.toLocaleString('fr-DZ') + ' DA'

export default function KitOrder() {
  const [motifs,setMotifs] = useState<string[]>(['alphabet'])
  const [delivery,setDelivery] = useState<'alger'|'domicile'|'bureau'>('alger')
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState('')
  const [reference,setReference] = useState('')
  const key = useRef('')
  const pending = useRef(false)
  const fee = delivery === 'domicile' ? 900 : 400
  const total = 2500 + fee
  function toggle(id:string) {
    setMotifs(prev=>prev.includes(id)?prev.filter(x=>x!==id):[...prev,id])
    setError('')
  }
  async function submit(e:FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if(pending.current) return
    if(!motifs.length){setError('Choisis au moins un motif.');return}
    const data=Object.fromEntries(new FormData(e.currentTarget))
    pending.current=true;setBusy(true);setError('')
    try {
      if(!key.current) key.current=crypto.randomUUID()
      const res=await fetch('/api/commandes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,catalogue:'kit-creatif',request_id:key.current,motifs,mode_livraison:delivery==='bureau'?'bureau':'domicile',zone_livraison:delivery==='alger'?'alger':'hors-alger'})})
      const result=await res.json()
      if(!res.ok||result.success!==true||typeof result.reference!=='string') throw new Error(result.error||'Impossible de confirmer la commande. Réessaie.')
      setReference(result.reference)
    } catch(err) {
      setError(err instanceof TypeError?'Connexion interrompue. Réessaie sans fermer cette page.':err instanceof Error?err.message:'Une erreur est survenue.')
    } finally {pending.current=false;setBusy(false)}
  }
  return <section id="commande" className="scroll-mt-4 bg-[#eee7db] px-5 py-14 sm:px-8 md:py-20">
    <div className="mx-auto max-w-4xl">
      <p className="text-xs font-black uppercase tracking-[.18em] text-[#b93723]">À toi de jouer</p>
      <h2 className="mb-2 mt-3 text-4xl font-black tracking-tight sm:text-5xl">Compose ton kit.</h2>
      <p className="mb-7 text-lg text-[#514941]">T-shirt + motifs de ton choix : <strong>2 500 DA</strong>, hors livraison.</p>
      {reference ? <div role="status" className="rounded-3xl bg-white p-7 shadow-sm"><h3 className="text-2xl font-black">Merci ! Ta commande est enregistrée.</h3><p className="my-3 break-all text-[#514941]">Référence : {reference}</p><p>Notre équipe te contactera pour confirmer les détails de livraison.</p><a className="mt-5 inline-flex rounded-full bg-[#b93723] px-5 py-3 font-bold text-white" href={'https://wa.me/213557440522?text='+encodeURIComponent('Bonjour, je souhaite confirmer ma commande kit créatif '+reference)}>Contacter Caractère sur WhatsApp</a></div> :
      <form onSubmit={submit} className="grid gap-5 rounded-3xl bg-[#faf7ef] p-5 shadow-sm sm:p-8">
        <fieldset disabled={busy} className="grid gap-3">
          <legend className="mb-3 text-xl font-black">1. Choisis tes motifs</legend>
          <p className="text-sm text-[#514941]">Alphabet, chats ou les deux, au même prix.</p>
          <div className="grid gap-3 sm:grid-cols-2">{options.map(o=><label key={o.id} className={choiceClass}>
            <input className="h-5 w-5 shrink-0 accent-[#b93723]" type="checkbox" checked={motifs.includes(o.id)} onChange={()=>toggle(o.id)}/>
            <div className="min-w-0"><div className="mb-2 flex h-16 items-center justify-center gap-1 rounded-lg bg-[#eee7db]" aria-hidden="true">{o.id==='alphabet'?['A','B','C'].map((c,i)=><span key={c} className="px-2 py-1 font-serif text-3xl font-bold" style={{background:['#252321','#c7796e','#e6c8aa'][i],color:i===0?'white':'#211e1b'}}>{c}</span>):<span className="text-4xl">🐈 🐈‍⬛</span>}</div><strong>{o.label}</strong><p className="text-xs text-[#514941]">{o.desc}</p></div>
          </label>)}</div>
        </fieldset>
        <fieldset disabled={busy} className="grid gap-3 border-t border-[#d9cfc4] pt-4">
          <legend className="pr-2 text-xl font-black">2. Ton T-shirt</legend>
          <label className="font-semibold">Taille<select name="taille" className={inputClass} required defaultValue=""><option value="" disabled>Choisir la taille</option>{['S','M','L','XL','XXL'].map(t=><option key={t}>{t}</option>)}</select></label>
          <div className="grid grid-cols-2 gap-3">{['Noir','Blanc'].map((c,i)=><label key={c} className={choiceClass}><input type="radio" className="h-5 w-5 accent-[#b93723]" name="couleur" value={c} defaultChecked={i===0} required/><span className="h-6 w-6 rounded-full border border-[#c9beb2]" style={{background:i===0?'#222':'#fff'}}/><strong>{c}</strong></label>)}</div>
        </fieldset>
        <fieldset disabled={busy} className="grid gap-3 border-t border-[#d9cfc4] pt-4">
          <legend className="pr-2 text-xl font-black">3. Tes coordonnées</legend>
          <label className="font-semibold">Nom complet<input name="nom_client" autoComplete="name" maxLength={161} required className={inputClass} placeholder="Nom et prénom"/></label>
          <label className="font-semibold">Numéro de téléphone<input name="telephone" type="tel" autoComplete="tel" inputMode="tel" maxLength={24} required className={inputClass} placeholder="05 55 00 00 00"/></label>
          <label className="font-semibold">Adresse (rue, commune, wilaya)<textarea name="adresse" autoComplete="street-address" minLength={4} maxLength={250} required rows={2} className={inputClass} placeholder="Indique ton adresse complète"/></label>
        </fieldset>
        <fieldset disabled={busy} className="grid gap-3 border-t border-[#d9cfc4] pt-4">
          <legend className="pr-2 text-xl font-black">4. Livraison</legend>
          <label className={choiceClass}><input type="radio" name="mode_livraison" checked={delivery==='alger'} onChange={()=>setDelivery('alger')} className="h-5 w-5 accent-[#b93723]"/><span className="flex-1 font-semibold">Alger — à domicile</span><strong>400 DA</strong></label>
          <label className={choiceClass}><input type="radio" name="mode_livraison" checked={delivery==='domicile'} onChange={()=>setDelivery('domicile')} className="h-5 w-5 accent-[#b93723]"/><span className="flex-1 font-semibold">À domicile (hors Alger)</span><strong>900 DA</strong></label>
          <label className={choiceClass}><input type="radio" name="mode_livraison" checked={delivery==='bureau'} onChange={()=>setDelivery('bureau')} className="h-5 w-5 accent-[#b93723]"/><span className="flex-1 font-semibold">Au bureau de livraison</span><strong>400 DA</strong></label>
        </fieldset>
        <div className="rounded-2xl bg-[#252321] p-5 text-[#fff8ed]" aria-live="polite">
          <div className="flex justify-between text-sm"><span>Kit créatif</span><strong>{money(2500)}</strong></div>
          <div className="mt-2 flex justify-between text-sm"><span>Livraison</span><strong>{money(fee)}</strong></div>
          <div className="mt-4 flex items-center justify-between border-t border-white/20 pt-4"><span className="font-bold">Total à payer</span><strong className="text-3xl">{money(total)}</strong></div>
        </div>
        <p className="text-xs text-[#514941]">Tes coordonnées sont utilisées pour traiter ta commande. <a href="/mentions-legales" className="underline">Conditions et confidentialité</a>.</p>
        <button type="submit" disabled={busy||!motifs.length} className="min-h-[56px] rounded-full bg-[#b93723] px-6 py-4 font-extrabold text-white hover:bg-[#922b1b] disabled:opacity-50">{busy?'Enregistrement…':'Commander · '+money(total)}</button>
        {error&&<p role="alert" className="text-sm font-bold text-[#b93723]">{error}</p>}
      </form>}
    </div>
  </section>
}
