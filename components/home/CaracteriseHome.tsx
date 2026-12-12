import Link from 'next/link'
import Footer from '@/components/layout/Footer'
import ShirtComparison from './ShirtComparison'
import ShirtExamples from './ShirtExamples'
import styles from './Entree.module.css'

export default function CaracteriseHome({ simulation }: { simulation: string }) {
  return <div className={styles.page}>
    <header className={styles.bar}>
      <Link href="/" aria-label="Caractère, accueil">CARACTÈRE.</Link>
      <nav className={styles.quickLinks} aria-label="Découvrir Caractère">
        <Link className={styles.collectionButton} href="/caractere-collection">
          Caractère Collection <span aria-hidden="true">→</span>
        </Link>
        <Link className={styles.kitLink} href="/kit-creatif">Kit créatif <span aria-hidden="true">↗</span></Link>
      </nav>
    </header>
    <main>
    <div className={styles.hero}>
      <div className={styles.heading}>
        <p className={styles.eyebrow}>Le T-shirt caractérisé</p>
        <h1>Votre équipe. <br />Aux couleurs <br />de votre marque.</h1>
      </div>
      <ShirtExamples />
      <div className={styles.action}>
        <p>Une flèche sur l’épaule, une courbe sur le côté… On reprend les détails de votre logo pour dessiner un T-shirt qu’on reconnaît de loin.</p>
        <Link id="commande" className={styles.cta} href={simulation}>Obtenir ma simulation gratuite <span aria-hidden="true">→</span></Link>
        <small>Envoyez votre logo. Validez le visuel avant de commander.</small>
      </div>
    </div>
    <ShirtComparison simulation={simulation} />
    </main>
    <details className={styles.links}><summary>Contact et liens utiles</summary><Link className={styles.orderLink} href="/simulation?parcours=equipe">Commander en ligne</Link><Footer compact /></details>
  </div>
}
