
import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { ONI_ROOT, ONI_PRODUCTS, oniPrice, type OniProduct } from '@/lib/oni-dragon'
import styles from './collection.module.css'

export const metadata: Metadata = {
  title: 'Caractère Collection | ONI DROP',
  description: 'Découvre les quatre ensembles streetwear ONI DROP de Caractère Collection.',
  alternates: { canonical: 'https://www.caracteredz.com' + ONI_ROOT },
  openGraph: { images: ['/images/oni-drop/oni-drop.jpg'] },
}

const cardPhotos: Partial<Record<OniProduct['id'], OniProduct['photos'][number]>> = {
  'dragon-rouge': { src: '/images/oni-drop/dragon-manche.jpg', alt: 'Dragon rouge, détail de la manche devant un mur bleu', width: 1152, height: 1536 },
  'florale-rouge': { src: '/images/oni-drop/fleurs-rouges-detail.jpg', alt: 'Hoodie et pantalon Florale rouge posés à plat', width: 1536, height: 2048 },
  'florale-blanche': { src: '/images/oni-drop/florale-blanche-portee.jpg', alt: 'Ensemble Florale blanche porté, fleurs blanches sur la manche et le pantalon', width: 1637, height: 2048 },
}

export default function CaractereCollectionPage() {
  return <main className={styles.page}>
    <header className={styles.header}>
      <Link className={styles.brand} href="/">Caractère <span>Collection</span></Link>
      <Link href="/">Accueil <span aria-hidden="true">↗</span></Link>
    </header>
    <section className={styles.catalogue} aria-labelledby="oni-title">
      <p className={styles.eyebrow}>Caractère Collection / Les ensembles</p>
      <h1 id="oni-title">ONI DROP<span>.</span></h1>
      <p className={styles.intro}>Hoodie zippé et pantalon baggy à bas droit. Choisis ton ensemble pour voir les photos et demander ta taille.</p>
      <div id="commande-dragon" className={styles.productGrid}>
        {ONI_PRODUCTS.map(p => {
          const photo = cardPhotos[p.id] ?? p.photos[0]
          return <Link href={ONI_ROOT + '/' + p.id} key={p.id} className={styles.productCard}>
            <Image {...photo} sizes="(max-width: 640px) 48vw, (max-width: 1250px) 25vw, 300px" priority={p.id === 'dragon-rouge'} />
            <div className={styles.cardCopy}>
              <h2>{p.name}</h2>
              <p>{p.price === null ? 'Prix sur demande' : oniPrice(p.price)}</p>
              <span>Voir le produit <span aria-hidden="true">→</span></span>
            </div>
          </Link>
        })}
      </div>
    </section>
    <footer className={styles.footer}><span>© Caractère Collection</span><Link href="/">Retour à Caractère</Link></footer>
  </main>
}
