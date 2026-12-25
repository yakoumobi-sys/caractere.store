import Link from 'next/link'
import Image from 'next/image'
import { ONI_HOME_PHOTO, ONI_ROOT } from '@/lib/oni-dragon'
import { CARACTERISE_PRODUCTS } from '@/lib/caracterise'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import ShirtComparison from './ShirtComparison'
import ShirtExamples from './ShirtExamples'
import styles from './Entree.module.css'

export default function CaracteriseHome({ simulation }: { simulation: string }) {
  const simulationFor = (id: string) => {
    const params = new URLSearchParams(simulation.split('?')[1] || '')
    params.set('product', id)
    return '/simulation?' + params.toString()
  }
  return <div className={styles.page}>
    <a href="#contenu" className={styles.skip}>Aller au contenu</a>
    <Navbar />
    <main id="contenu">
      <section className={styles.hero} aria-labelledby="home-title">
        <div className={styles.heading}>
          <p className={styles.eyebrow}>Vêtements personnalisés · Atelier à Alger</p>
          <h1 id="home-title">Le vêtement<br/>devient<br/>le logo.</h1>
          <p className={styles.lead}>Votre identité ne mérite pas seulement d'être imprimée. Elle mérite d'être portée.</p>
          <div className={styles.heroActions}>
            <Link id="commande" className={styles.cta} href={simulation}>Obtenir ma simulation gratuite</Link>
            <a className={styles.textLink} href="#comparatif">Voir la différence</a>
          </div>
          <p className={styles.note}>Simulation gratuite, sans engagement. Validez le visuel avant de commander.</p>
        </div>
        <ShirtExamples />
      </section>

      <div className={styles.trust} aria-label="Le service Caractère">
        <span>Design sur mesure</span><span>DTF &amp; broderie</span><span>De la pièce unique à la série</span><span>Livraison en Algérie</span>
      </div>

      <section className={styles.section} aria-labelledby="pieces">
        <div className={styles.sectionHeading}>
          <h2 id="pieces">Habillez votre identité.</h2>
          <Link href="/produits" className={styles.textLink}>Tout le catalogue</Link>
        </div>
        <div className={styles.products}>
          {CARACTERISE_PRODUCTS.map(p => <Link href={simulationFor(p.id)} key={p.id} className={styles.product}>
            <div className={styles.productImage}>
              <Image src={p.image} alt={p.alt} fill sizes="(max-width: 600px) 46vw, (max-width: 1000px) 45vw, 24vw" />
            </div>
            <div className={styles.productCopy}><h3>{p.label}</h3><span>Personnaliser</span></div>
          </Link>)}
        </div>
      </section>

      <ShirtComparison simulation={simulation} />

      <section className={styles.process} aria-labelledby="process-title">
        <div>
          <h2 id="process-title">De votre logo<br/>à votre tenue.</h2>
          <p>Vous nous confiez votre identité. Notre atelier lui donne forme.</p>
          <Link href={simulation} className={styles.cta}>Demander ma simulation</Link>
        </div>
        <ol>
          <li><span>01</span><div><h3>Envoyez votre logo</h3><p>Choisissez votre vêtement et indiquez vos préférences.</p></div></li>
          <li><span>02</span><div><h3>Découvrez votre design</h3><p>Notre équipe prépare la simulation de votre tenue.</p></div></li>
          <li><span>03</span><div><h3>Validez et commandez</h3><p>Confirmez le visuel avec l'équipe Caractère avant fabrication.</p></div></li>
        </ol>
      </section>

      <section className={styles.section} aria-labelledby="univers-title">
        <div className={styles.sectionHeading}><h2 id="univers-title">Un Caractère pour chacun.</h2></div>
        <div className={styles.worlds}>
          <Link href="/entreprises" className={styles.world}>
            <div className={styles.worldPhoto}><Image src="/images/campaign/entreprise-uniformes.webp" fill alt="Tenues professionnelles Caractère" sizes="(max-width: 700px) 94vw, 48vw" /></div>
            <div className={styles.worldCopy}><h3>Entreprises</h3><p>Habillez vos équipes à votre image.</p><span>Découvrir l'offre</span></div>
          </Link>
          <Link href={ONI_ROOT} className={styles.world}>
            <div className={styles.worldPhoto}><Image src={ONI_HOME_PHOTO} fill alt="Ensemble Caractère Collection avec motif dragon" sizes="(max-width: 700px) 94vw, 48vw" /></div>
            <div className={styles.worldCopy}><h3>Caractère Collection</h3><p>Des pièces pensées pour votre style.</p><span>Voir la collection</span></div>
          </Link>
          <Link href="/kit-creatif" className={styles.miniWorld}><h3>Caractère DIY</h3><p>Créez votre propre T-shirt chez vous.</p><span>Découvrir le kit</span></Link>
          <Link href="/print-on-demand" className={styles.miniWorld}><h3>Créer sa marque</h3><p>Donnez vie à vos designs, pièce par pièce.</p><span>Print on Demand</span></Link>
        </div>
        <div className={styles.secondaryLinks}><Link href="/one-piece">Hoodies One Piece</Link><Link href="/privilege">Caractère Privilège</Link><Link href="/devis-express">Devis express</Link><Link href="/guides">Guides de personnalisation</Link></div>
      </section>
      <section className={styles.finalCta}>
        <h2>Votre marque.<br/>Votre tenue.</h2>
        <div><p>Commencez par votre logo. On s'occupe du reste.</p><Link href={simulation} className={styles.cta}>Obtenir ma simulation gratuite</Link></div>
      </section>
    </main>
    <Footer compact />
  </div>
}
