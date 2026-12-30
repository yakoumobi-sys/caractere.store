'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Icon } from '@/components/layout/Studio'
import s from './Entree.module.css'

const concepts = [
  ['Ifri','ifri','Les montagnes du logo se déploient sur le bas du t-shirt. Deux lignes bleues suivent le relief.'],
  ['Djezzy','djezzy','On garde la pointe du triangle et on la prolonge sur le flanc du t-shirt.'],
  ['El Mordjene','el-mordjene','Les deux couleurs de la pâte à tartiner deviennent des courbes sur le coton crème.'],
  ['Tasty Crusty','tasty','Les palmiers et les bandes roses donnent au motif sa forme, même de loin.'],
  ['Hamoud Boualem','hamoud','Le lion du logo prend place sur le côté, dessiné en noir sur fond jaune.'],
]

export default function ShirtComparison({ simulation }: { simulation: string }) {
  const [index, setIndex] = useState(0)
  const [brand,file,detail] = concepts[index]
  return <section className={s.compare} id="comparatif" aria-labelledby="compare-title">
    <div className={s.wrap}>
      <div className={s.compareIntro}>
        <p className={s.eyebrow}>La touche Caractère</p>
        <h2 id="compare-title">Du logo au motif.</h2>
        <p>On reprend un détail de votre logo pour créer un vêtement reconnaissable au premier regard.</p>
      </div>
      <div className={s.brands} role="group" aria-label="Choisir une marque à comparer">
        {concepts.map(([name], i) => <button type="button" key={name} aria-pressed={i === index} onClick={() => setIndex(i)}>{name}</button>)}
      </div>
      <figure className={s.comparisonImage}>
        <img src={'/images/caracterise/comparatifs/'+file+'.webp'} loading="lazy" decoding="async" alt={brand+' en version classique et en version Caractère'}/>
      </figure>
      <div className={s.compareEnd}>
        <p aria-live="polite">{detail}</p>
        <small>Concepts créatifs, sans partenariat officiel avec les marques.</small>
        <Link className={s.textLink} href={simulation}>Essayer avec mon logo <Icon name="arrow" size={17}/></Link>
      </div>
    </div>
  </section>
}
