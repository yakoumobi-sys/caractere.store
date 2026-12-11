import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import styles from './collection.module.css'
import DragonOrder from './DragonOrder'

const root = '/caractere-collection'
const origin = 'https://www.caracteredz.com'
const img = (file: string) => `/images/oni-drop/${file}.jpg`
const description = 'ONI DROP par Caractère Collection : ensembles noirs à coupe ample, motifs floraux et dragons, en rouge ou monochrome.'

export const metadata: Metadata = {
  title: 'Caractère Collection | ONI DROP',
  description,
  alternates: { canonical: origin + root },
  openGraph: { title: 'ONI DROP | Caractère Collection', description, url: origin + root, images: [{ url: img('oni-drop'), width: 2048, height: 2048, alt: 'Deux silhouettes ONI aux motifs floraux blanc et rouge' }] },
  twitter: { card: 'summary_large_image', title: 'ONI DROP | Caractère Collection', description, images: [img('oni-drop')] },
}

const editions = [
  { family: 'Florale', pieces: [
    { file: 'fleurs-rouges', name: 'Rouge', alt: 'Ensemble noir porté, hoodie zippé et pantalon ample à fleurs rouges', color: 'red' },
    { file: 'fleurs-blanches', name: 'Blanc', alt: 'Ensemble noir porté, hoodie zippé et pantalon ample à fleurs blanches', color: 'white' },
  ]},
  { family: 'Dragon', pieces: [
    { file: 'dragon-rouge', name: 'Rouge', alt: 'Hoodie noir avec dragon à accents rouges sur la manche, pantalon baggy au soleil rouge et aux nuages', color: 'red' },
    { file: 'dragon-monochrome', name: 'Monochrome', alt: 'Ensemble noir, dragon argenté sur la manche et motif lunaire monochrome sur le pantalon', color: 'white' },
  ]},
]

const details = [
  { file: 'fleurs-rouges-detail', caption: 'Florale rouge', alt: 'Hoodie et pantalon aux fleurs rouges, posés sur du béton', width: 1536, height: 2048 },
  { file: 'fleurs-blanches-detail', caption: 'Florale blanche', alt: 'Hoodie et pantalon aux fleurs blanches, posés sur du béton', width: 1536, height: 2048 },
  { file: 'dragon-profil', caption: 'Dragon rouge', alt: 'Détail de profil du dragon sur la manche et des nuages sur le pantalon', width: 1086, height: 1448 },
]

export default function CaractereCollectionPage() {
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link className={styles.brand} href="/" aria-label="Retour à l’accueil de Caractère">Caractère <span>Collection</span></Link>
        <a href="#editions">Les éditions <span aria-hidden="true">↘</span></a>
      </header>

      <section className={styles.hero} aria-labelledby="oni-title">
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>Caractère Collection / Lookbook</p>
          <h1 id="oni-title">ONI<br />DROP<span>.</span></h1>
          <p className={styles.intro}>Hoodie zippé, pantalon baggy à bas droit. Le motif prend une manche et une jambe, le reste reste noir.</p>
          <div className={styles.heroActions}>
            <a className={styles.button} href="#commande-dragon">Demander l’ensemble Dragon <span aria-hidden="true">↓</span></a>
            <a href="#editions">Voir les éditions</a>
          </div>
        </div>
        <figure className={styles.cover}>
          <Image src={img('oni-drop')} alt="Deux silhouettes ONI face à un mur en béton : fleurs blanches à gauche, fleurs rouges à droite" width={2048} height={2048} sizes="(max-width: 720px) 100vw, 62vw" priority />
          <figcaption>ONI / Florale — blanc &amp; rouge</figcaption>
        </figure>
      </section>

      <section id="editions" className={styles.editions} aria-labelledby="editions-title">
        <p className={styles.eyebrow}>01 / Les silhouettes</p>
        <h2 id="editions-title">Deux motifs. Quatre expressions.</h2>
        {editions.map(group => (
          <section key={group.family} className={styles.family} aria-labelledby={`edition-${group.family.toLowerCase()}`}>
            <h3 id={`edition-${group.family.toLowerCase()}`}>{group.family}</h3>
            <div className={styles.grid}>
              {group.pieces.map(piece => (
                <figure key={piece.file}>
                  <Image className={styles.piece} src={img(piece.file)} alt={piece.alt} width={piece.file === 'dragon-rouge' ? 1024 : piece.file === 'dragon-monochrome' ? 1086 : 1442} height={piece.file === 'dragon-rouge' ? 1536 : piece.file === 'dragon-monochrome' ? 1448 : 2048} sizes="(max-width: 560px) 46vw, (max-width: 1250px) 44vw, 550px" />
                  <figcaption><i className={piece.color === 'red' ? styles.red : styles.white} aria-hidden="true" />{piece.name}</figcaption>
                </figure>
              ))}
            </div>
          </section>
        ))}
      </section>

      <DragonOrder />

      <section className={styles.editions} aria-labelledby="details-title">
        <p className={styles.eyebrow}>03 / Le motif</p>
        <h2 id="details-title">Regarde les détails.</h2>
        <div className={styles.details}>{details.map(detail => (
          <figure key={detail.file}>
            <Image src={img(detail.file)} alt={detail.alt} width={detail.width} height={detail.height} sizes="(max-width: 650px) 90vw, (max-width: 1250px) 28vw, 360px" />
            <figcaption>{detail.caption}</figcaption>
          </figure>
        ))}</div>
      </section>

      <footer className={styles.footer}>
        <span>© Caractère Collection</span>
        <Link href="/">Retour à Caractère <span aria-hidden="true">↗</span></Link>
      </footer>
    </main>
  )
}
