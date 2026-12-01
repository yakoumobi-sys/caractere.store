'use client'

import { useState } from 'react'
import Link from 'next/link'
import styles from './Entree.module.css'

const concepts = [
  { name: 'Ifri', file: 'ifri', detail: 'Sur le modèle classique, les montagnes tiennent dans le logo côté cœur. Sur le T-shirt caractérisé, elles traversent le devant du vêtement.' },
  { name: 'El Mordjene', file: 'el-mordjene', detail: 'Le logo côté cœur laisse place à des courbes chocolat et noisette sur un T-shirt crème.' },
  { name: 'Hamoud Boualem', file: 'hamoud', detail: 'À gauche, le lion se déploie sur le T-shirt jaune. À droite, il tient dans le petit logo du modèle classique.' },
  { name: 'Tasty Crusty', file: 'tasty', detail: 'Les palmiers du logo deviennent un grand motif rose sur le T-shirt noir.' },
  { name: 'Djezzy', file: 'djezzy', detail: 'Le triangle rouge du logo devient le motif principal du T-shirt, dessiné en blanc sur le flanc.' },
]

export default function ShirtComparison({ simulation }: { simulation: string }) {
  const [index, setIndex] = useState(0)
  const concept = concepts[index]
  const image = <img src={'/images/caracterise/comparatifs/' + concept.file + '.webp'} loading="lazy" decoding="async" alt={'Comparatif ' + concept.name + ' : T-shirt classique et Signature Caractère.'} />
  return <section className={styles.compare} id="comparatif" aria-labelledby="compare-title">
    <div className={styles.inner}>
      <p className={styles.eyebrow}>Comparatif</p>
      <h2 id="compare-title">Du logo au T-shirt caractérisé</h2>
      <p className={styles.compareLead}>Le même logo, deux façons de le porter : à gauche le modèle classique, à droite le T-shirt caractérisé.</p>
      <div className={styles.brands} role="group" aria-label="Choisir une marque à comparer">
        {concepts.map((item, i) => <button type="button" key={item.file} aria-pressed={i === index} onClick={() => setIndex(i)}>{item.name}</button>)}
      </div>
      <figure aria-live="polite">
        <div className={styles.comparisonImage}>
          {concept.file === 'hamoud' ? <Link href={simulation} aria-label="Demander ma simulation gratuite">{image}</Link> : image}
        </div>
        <figcaption>{concept.detail}</figcaption>
      </figure>
      <small>Concepts créatifs · Collaborations non officielles.</small>
    </div>
  </section>
}
