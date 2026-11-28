import Image from 'next/image'
import Link from 'next/link'
import { CARACTERISE_PRODUCTS } from '@/lib/caracterise'
import OrderForm, { ProductLink } from './OrderForm'
import styles from './CaracteriseHome.module.css'

const poloExamples = [
  { name: 'La Vache qui rit', image: 'la-vache-qui-rit', alt: 'Polo rouge à manches longues avec la tête de La Vache qui rit agrandie sur le côté' },
  { name: 'Twiza', image: 'twiza', alt: 'Polo noir à manches longues avec les pétales bleus et rouges de Twiza sur le flanc' },
  { name: 'Unilever', image: 'unilever', alt: 'Polo noir à manches longues avec les motifs bleus du logo Unilever sur le flanc' },
  { name: 'Force Xpress', image: 'force-xpress', alt: 'Polo bordeaux à manches longues avec le personnage et le X de Force Xpress' },
  { name: 'Henkel', image: 'henkel', alt: 'Polo rouge à manches longues avec le lettrage Henkel et son ovale blanc sur le côté' },
  { name: 'Swalis', image: 'swalis', alt: 'Polo bleu nuit à manches longues avec les vagues dorées de Swalis sur le flanc' },
]

const questions = [
  {
    question: 'Qu’est-ce qu’un vêtement caractérisé ?',
    answer: 'On reprend les couleurs et les formes de votre logo pour composer un design qui épouse le vêtement. On vous propose les placements à l’avant et au dos, avec des marquages DTF localisés et de l’espace au-dessus de l’ourlet.',
  },
  {
    question: 'Quel est le prix de mon projet ?',
    answer: 'Le tarif dépend du vêtement, de la quantité et du marquage. Demandez une simulation gratuite pour recevoir un devis adapté à votre projet.',
  },
  {
    question: 'Puis-je commander pour toute mon équipe ?',
    answer: 'Oui. Vous pouvez demander une pièce ou une série pour votre équipe. Indiquez la quantité souhaitée dans votre demande, puis précisez les tailles avec l’atelier.',
  },
  {
    question: 'Livrez-vous dans ma wilaya ?',
    answer: 'Nous livrons dans les 58 wilayas. L’atelier vous précise les frais et le délai au moment du devis.',
  },
]

export default function CaracteriseHome() {
  const simulation = "#commande"

  return (
    <div className={styles.site}>
      <a className={styles.skip} href="#contenu">Aller au contenu</a>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link href="/" className={styles.brand} aria-label="Caractère, accueil">
            CARACTÈRE<span>.</span>
          </Link>
          <nav className={styles.navigation} aria-label="Navigation principale">
            <a href="#modeles">Les modèles</a>
            <a href="#exemples">Exemples</a>
            <a href="#comment">Comment ça marche</a>
            <Link href="/entreprises">Entreprises</Link>
          </nav>
          <Link href={simulation} className={styles.headerCta}>Commander</Link>
        </div>
      </header>

      <main id="contenu" tabIndex={-1}>
        <section className={styles.hero} aria-labelledby="titre">
          <div className={styles.heroVisual}>
            <Image src="/images/caracterise/campagne.webp" alt="T-shirt écru, polo noir et gilet de travail bleu nuit avec des motifs orange issus du même logo" fill priority sizes="(max-width: 760px) 100vw, 70vw" />
          </div>
          <div className={styles.heroInner}>
            <div className={styles.heroCopy}>
              <p className={styles.kicker}>Atelier Caractère · Aïn Benian</p>
              <h1 id="titre">Le vêtement<br />devient le logo<span>.</span></h1>
              <p className={styles.lead}>Votre logo inspire les lignes et les couleurs de chaque pièce. Habillez votre équipe avec un polo, un T-shirt ou un gilet qui porte votre identité.</p>
              <div className={styles.heroActions}>
                <Link href={simulation} className={styles.button}>Commander pour mon équipe</Link>
                <a href="#modeles" className={styles.secondary}>Voir les modèles</a>
              </div>
              <p className={styles.heroNote}>Simulation gratuite · Sans engagement</p>
            </div>
          </div>
        </section>

        <ul className={styles.benefits} aria-label="Services Caractère">
          <li>À partir d’une pièce</li>
          <li>Design validé avant production</li>
          <li>Livraison dans les 58 wilayas</li>
        </ul>

        <OrderForm />

        <section className={`${styles.wrap} ${styles.collection}`} id="modeles" aria-labelledby="titre-modeles">
          <div className={styles.sectionIntro}>
            <h2 id="titre-modeles">Choisissez votre vêtement.</h2>
            <p>Exemples de compositions. Votre design sera créé à partir de votre logo.</p>
          </div>
          <div className={styles.cards}>
            {CARACTERISE_PRODUCTS.map((product) => (
              <article className={styles.card} key={product.id}>
                <div className={styles.productImage}>
                  <Image src={product.image} alt={`Exemple de ${product.label.toLowerCase()} avec un marquage graphique orange`} fill sizes="(max-width: 680px) 92vw, (max-width: 1250px) 31vw, 395px" />
                </div>
                <div className={styles.cardContent}>
                  <h3>{product.name}</h3>
                  <p>{product.description}</p>
                  <ProductLink product={product.id} className={styles.cardCta}>{product.action}</ProductLink>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.gallery} id="exemples" aria-labelledby="titre-exemples">
          <div className={styles.wrap}>
            <div className={styles.sectionIntro}>
              <h2 id="titre-exemples">Polos caractérisés en images</h2>
              <p>Six exemples de polos manches longues, chacun composé à partir des formes et des couleurs du logo.</p>
            </div>
            <div className={styles.galleryGrid}>
              {poloExamples.map(({ name, image, alt }) => (
                <figure className={styles.galleryItem} key={image}>
                  <div className={styles.galleryImage}>
                    <Image src={`/images/caracterise/polos/${image}.webp`} alt={alt} fill sizes="(max-width: 680px) 46vw, (max-width: 1250px) 31vw, 400px" />
                  </div>
                  <figcaption>{name}</figcaption>
                </figure>
              ))}
            </div>
            <ProductLink product="polo" className={`${styles.cardCta} ${styles.galleryCta}`}>Commander mon polo caractérisé</ProductLink>
          </div>
        </section>

        <section className={styles.process} id="comment" aria-labelledby="titre-processus">
          <div className={styles.wrap}>
            <h2 id="titre-processus">Du logo au vêtement.</h2>
            <ol className={styles.steps}>
              <li><h3>Choisissez votre modèle</h3><p>T-shirt, polo ou gilet. Indiquez la quantité et vos préférences.</p></li>
              <li><h3>Envoyez votre logo</h3><p>Votre commande est enregistrée sur le site. Transmettez ensuite votre logo à l’atelier avec la référence reçue.</p></li>
              <li><h3>Validez le résultat</h3><p>Recevez votre simulation et votre devis. Vous validez le design avant la production.</p></li>
            </ol>
            <Link href={simulation} className={styles.button}>Préparer ma commande</Link>
          </div>
        </section>

        <section className={`${styles.wrap} ${styles.faq}`} aria-labelledby="titre-faq">
          <h2 id="titre-faq">Vos questions</h2>
          <div>
            {questions.map(({ question, answer }) => (
              <details key={question}>
                <summary>{question}</summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
