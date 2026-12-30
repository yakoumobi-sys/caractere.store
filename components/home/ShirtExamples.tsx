'use client'

import Link from 'next/link'
import { useState, useRef } from 'react'
import { Icon } from '@/components/layout/Studio'
import s from './Entree.module.css'

const looks = [
  { id:'tshirt', title:'Votre logo.', accent:'Votre style.', description:'On transforme votre logo en vêtements personnalisés, de la pièce unique à la tenue d’équipe.', alt:'T-shirt bleu roi, lettrage blanc Caractère Alger imprimé dans le dos' },
  { id:'polo', title:'Votre équipe.', accent:'Votre image.', description:'Un polo pour chaque membre de votre équipe, avec votre logo brodé côté cœur.', alt:'Polo noir avec une broderie ivoire côté cœur' },
  { id:'hoodie', title:'Votre idée.', accent:'Votre marque.', description:'Créez votre premier hoodie avec un motif sur mesure. Validez le design avant de lancer la série.', alt:'Hoodie écru avec une vague rouge imprimée au dos' },
]

export default function ShirtExamples({ urls }: { urls: Record<string,string> }) {
  const [index, setIndex] = useState(0)
  const touch = useRef<{ x:number; y:number }>()
  const current = looks[index]
  function move(by: number) { setIndex(i => (i + looks.length + by) % looks.length) }
  return <section className={s.hero} aria-labelledby="home-title" aria-roledescription="carrousel"
    onTouchStart={e => {
      const t = e.touches[0]
      touch.current = e.touches.length === 1 ? {x:t.clientX,y:t.clientY} : undefined
    }}
    onTouchEnd={e => {
      if (!touch.current) return
      const dx = e.changedTouches[0].clientX - touch.current.x
      const dy = e.changedTouches[0].clientY - touch.current.y
      touch.current = undefined
      if (Math.abs(dx)>55 && Math.abs(dx)>Math.abs(dy)*2) move(dx<0 ? 1 : -1)
    }}>
    <div className={s.heroPhoto}>
      {looks.map((item,i) => <img key={item.id} alt={item.alt} src={'/images/studio/'+item.id+'.webp'}
        fetchPriority={i === 0 ? 'high' : 'low'} aria-hidden={i!==index}
        width={1774} height={887} draggable={false}/>)}
    </div>
    <div className={s.heroInner}>
      <div className={s.copy}>
        <p className={s.eyebrow}>Atelier textile à Alger</p>
        <div aria-live="polite" aria-atomic="true">
          <h1 id="home-title">{current.title}<br/><span>{current.accent}</span></h1>
          <p className={s.description}>{current.description}</p>
        </div>
        <div className={s.actions}>
          <Link id="commande" className={s.cta} href={urls[current.id]}>Simulation gratuite <Icon name="arrow" size={19}/></Link>
          <a className={s.textLink} href="#pieces">Voir les modèles <Icon name="down" size={17}/></a>
        </div>
      </div>
      <div className={s.controls}>
        <div className={s.counter} aria-hidden="true">0{index+1}<span><i style={{transform:'translateX(' + index*100 + '%)'}}/></span>03</div>
        <button type="button" onClick={() => move(-1)} aria-label="Visuel précédent"><Icon name="left"/></button>
        <button type="button" onClick={() => move(1)} aria-label="Visuel suivant"><Icon name="arrow"/></button>
      </div>
    </div>
  </section>
}
