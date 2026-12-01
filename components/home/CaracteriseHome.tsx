import Link from 'next/link'
import Footer from '@/components/layout/Footer'
import { CARACTERISE_PRODUCTS } from '@/lib/caracterise'
import ShirtComparison from './ShirtComparison'
import ShirtExamples from './ShirtExamples'
import styles from './Entree.module.css'

const WHATSAPP = 'https://wa.me/213557440522'

const steps = [
  { title: 'Envoyez votre logo', text: 'Par WhatsApp ou via le formulaire. Une photo ou un fichier PNG, JPG, WEBP ou PDF suffit.' },
  { title: 'Recevez votre simulation', text: 'Notre atelier à Aïn Benian place votre logo sur le modèle choisi, puis vous envoie le devis.' },
  { title: 'Validez, puis fabriquons', text: 'Vous validez le visuel et le prix avant la moindre fabrication.' },
]

export default function CaracteriseHome({ simulation }: { simulation: string }) {
  // La simulation conserve les paramètres UTM ; seul le modèle change selon la pièce choisie.
  const base = new URLSearchParams(simulation.split('?')[1])
  const productHref = (id: string) => {
    const params = new URLSearchParams(base)
    params.set('product', id)
    return '/simulation?' + params.toString()
  }

  return <div className={styles.page}>
    <header className={styles.bar}>
      <div className={styles.barInner}>
        <Link href="/" className={styles.brand} aria-label="Caractère, accueil">CARACTÈRE.</Link>
        <div className={styles.barRight}>
          <span className={styles.barMeta}>Atelier textile · Aïn Benian</span>
          <Link className={styles.barCta} href={simulation}>Simulation gratuite</Link>
        </div>
      </div>
    </header>

    <main>
      <section className={styles.hero} aria-labelledby="home-title">
        <div className={styles.heading}>
          <p className={styles.eyebrow}>Le T-shirt caractérisé</p>
          <h1 id="home-title">Votre équipe. <br />Aux couleurs <br />de votre marque.</h1>
          <p className={styles.lead}>Une flèche sur l’épaule, une courbe sur le côté… On reprend les détails de votre logo pour dessiner un T-shirt qu’on reconnaît de loin.</p>
          <div className={styles.actions}>
            <Link id="commande" className={styles.cta} href={simulation}>Obtenir ma simulation gratuite <span aria-hidden="true">→</span></Link>
            <a className={styles.ghost} href="#comparatif">Voir les comparatifs</a>
          </div>
          <p className={styles.note}>Envoyez votre logo. Validez le visuel avant de commander.</p>
          <ul className={styles.proof} aria-label="Engagements">
            <li>Simulation gratuite</li>
            <li>Sans engagement</li>
            <li>Atelier à Aïn Benian</li>
          </ul>
        </div>
        <ShirtExamples />
      </section>

      <ShirtComparison simulation={simulation} />

      <section className={styles.steps} aria-labelledby="steps-title">
        <div className={styles.inner}>
          <p className={styles.eyebrow}>Comment ça marche</p>
          <h2 id="steps-title">Du logo à la fabrication, en trois étapes.</h2>
          <ol>
            {steps.map((step, i) => <li key={step.title}>
              <span className={styles.num} aria-hidden="true">0{i + 1}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>)}
          </ol>
        </div>
      </section>

      <section className={styles.products} aria-labelledby="products-title">
        <div className={styles.inner}>
          <p className={styles.eyebrow}>Le vêtement</p>
          <h2 id="products-title">Choisissez votre pièce.</h2>
          <ul className={styles.productGrid}>
            {CARACTERISE_PRODUCTS.map(product => <li key={product.id}>
              <h3>{product.name}</h3>
              <p>{product.description}</p>
              <Link href={productHref(product.id)}>{product.action} <span aria-hidden="true">→</span></Link>
            </li>)}
          </ul>
        </div>
      </section>

      <section className={styles.finale} aria-labelledby="finale-title">
        <div className={styles.inner}>
          <h2 id="finale-title">Votre logo mérite d’être porté.</h2>
          <p>Demandez votre simulation gratuite. Vous validez le visuel et le prix avant toute fabrication.</p>
          <div className={styles.actions}>
            <Link className={`${styles.cta} ${styles.ctaLight}`} href={simulation}>Obtenir ma simulation gratuite <span aria-hidden="true">→</span></Link>
            <a className={`${styles.ghost} ${styles.ghostLight}`} href={WHATSAPP} target="_blank" rel="noopener noreferrer">Écrire sur WhatsApp</a>
          </div>
        </div>
      </section>
    </main>

    <details className={styles.links}>
      <summary>Contact et liens utiles</summary>
      <Link className={styles.orderLink} href="/simulation?parcours=equipe">Commander en ligne</Link>
      <Footer compact />
    </details>

    <Link className={styles.sticky} href={simulation}>Obtenir ma simulation gratuite <span aria-hidden="true">→</span></Link>
  </div>
}
