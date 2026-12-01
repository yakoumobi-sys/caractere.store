import Image from 'next/image'
import Link from 'next/link'
import Footer from '@/components/layout/Footer'
import styles from './Entree.module.css'

export default function CaracteriseHome({ simulation }: { simulation: string }) {
  return <div className={styles.page}>
    <header className={styles.bar}><Link href="/" aria-label="Caractère, accueil">CARACTÈRE.</Link></header>
    <main className={styles.hero}>
      <div className={styles.copy}>
        <h1>Votre logo devient une tenue.</h1>
        <p>T-shirts, polos et gilets caractérisés pour votre équipe. Découvrez votre modèle avec votre logo avant de commander.</p>
        <Link id="commande" className={styles.cta} href={simulation}>Obtenir ma simulation gratuite</Link>
      </div>
      <div className={styles.photo}>
        <Image src="/images/caracterise/atelier/polo-maison-kesra.webp" alt="Polo caractérisé Maison Kesra porté, avec le motif crème du logo sur le tissu vert." fill priority sizes="(max-width: 700px) 100vw, 49vw" />
      </div>
    </main>
    <details className={styles.links}><summary>Contact et liens utiles</summary><Link className={styles.orderLink} href="/simulation?parcours=equipe">Commander en ligne</Link><Footer compact /></details>
  </div>
}
