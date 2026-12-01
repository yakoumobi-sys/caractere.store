'use client'

import Image from 'next/image'
import { useState } from 'react'
import styles from './Entree.module.css'

const examples = [
  { name: 'Yalidine', file: 'tshirt-yalidine', alt: 'T-shirt rouge de face et de dos, avec les flèches blanches de Yalidine sur l’épaule et le flanc.' },
  { name: 'Saif Islam', file: 'saif-signature', alt: 'T-shirt noir Saif Islam Parfums de face et de dos, avec des courbes dorées et le blason de la marque.' },
  { name: 'Hichem A51', file: 'hichem-a51', alt: 'T-shirt noir Hichem A51 de face et de dos, avec le visuel du restaurant et ses accents rouges.' },
]

export default function ShirtExamples() {
  const [index, setIndex] = useState(0)
  const example = examples[index]
  return <section className={styles.examples} aria-label="Exemples de T-shirts caractérisés">
    <div className={styles.photo} aria-live="polite">
      <Image key={example.file} src={'/images/caracterise/atelier/' + example.file + '.webp'} alt={example.alt} fill priority={index === 0} sizes="(max-width: 760px) 100vw, 56vw" />
    </div>
    <div className={styles.choices} role="group" aria-label="Choisir un exemple">
      {examples.map((item, i) => <button type="button" key={item.file} aria-pressed={index === i} onClick={() => setIndex(i)}>{item.name}</button>)}
    </div>
  </section>
}
