'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { Brand, Icon } from './Studio'
import s from './Navbar.module.css'

const primary = [
  ['/produits','Catalogue'], ['/entreprises','Entreprises'],
  ['/caractere-collection','Collection'], ['/print-on-demand','Créer sa marque'],
]
const sections = [
  { title:'Personnalisation', links:[['/simulation','Simulation gratuite'],['/entreprises/commande','Configurateur pro'],['/kit-creatif','Kit créatif DIY'],['/guides','Guides pratiques']] },
  { title:'Découvrir', links:[['/collection','Toutes les collections'],['/one-piece','Hoodies One Piece'],['/live/direct','Top 9 en direct'],['/live','Espace marques']] },
  { title:'Services', links:[['/comment-ca-marche','Comment ça marche'],['/avis','Avis clients'],['/privilege','Caractère Privilège'],['/devis-express','Devis express']] },
]

export default function Navbar() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [logged, setLogged] = useState(false)
  const header = useRef<HTMLElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const {data:{subscription}} = supabase.auth.onAuthStateChange((_, session) => setLogged(!!session?.user))
    return () => subscription.unsubscribe()
  }, [])
  useEffect(() => {
    setOpen(false)
  }, [pathname])
  useEffect(() => {
    if (!open) return
    function dismiss(event: Event) {
      if (!header.current?.contains(event.target as Node)) setOpen(false)
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') { setOpen(false); trigger.current?.focus() }
    }
    document.addEventListener('keydown',onKey)
    document.addEventListener('pointerdown',dismiss)
    document.addEventListener('focusin',dismiss)
    return () => {
      document.removeEventListener('keydown',onKey)
      document.removeEventListener('pointerdown',dismiss)
      document.removeEventListener('focusin',dismiss)
    }
  }, [open])
  const account = logged ? '/dashboard' : '/auth/login'
  const accountLabel = logged ? 'Mon compte' : 'Se connecter'
  return <header ref={header} className={s.header} onClick={event => {
    if ((event.target as Element).closest('a')) setOpen(false)
  }}>
    <div className={s.line}>
      <Brand />
      <nav className={s.primary} aria-label="Navigation principale">
        {primary.map(([url,label]) => <Link key={url} href={url} aria-current={pathname === url ? 'page' : undefined}>{label}</Link>)}
      </nav>
      <button type="button" ref={trigger} onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="cn-panneau" aria-label={open?'Fermer le menu':'Ouvrir le menu'} className={s.menu}>
        <span>Plus <Icon name="caret" size={14}/></span><Icon name={open?'close':'menu'} size={22}/>
      </button>
      <nav hidden={!open} className={s.panel} id="cn-panneau" aria-label="Tous les parcours">
        <div className={s.grid}>
          <div className={s.mobile}>
            {primary.map(([url,label]) => <Link key={url} href={url}>{label}<Icon name="arrow" size={18}/></Link>)}
            <Link href={account}>{accountLabel}<Icon name="user" size={18}/></Link>
          </div>
          {sections.map(({title,links})=><div key={title}>
            <strong>{title}</strong>
            {links.map(([url,label])=><Link key={url} href={url} prefetch={false}>{label}</Link>)}
          </div>)}
          <a className={s.contact} href="https://wa.me/213557440522" target="_blank" rel="noopener noreferrer">WhatsApp <Icon name="corner" size={16}/></a>
        </div>
      </nav>
      <div className={s.actions}>
        <Link className={s.icon} href="/produits#recherche-produit" aria-label="Rechercher un produit"><Icon name="search" size={22}/></Link>
        <Link className={s.icon} href={account} aria-label={accountLabel} title={accountLabel} prefetch={false}><Icon name="user" size={21}/></Link>
        <Link href="/devis-express" className={s.quote}>Devis express <Icon name="corner" size={16}/></Link>
      </div>
    </div>
  </header>
}
