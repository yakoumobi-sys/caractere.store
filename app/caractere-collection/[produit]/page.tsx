
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { COME_CLOSER_ID, COME_CLOSER_VARIANTS, ONI_PRODUCTS, ONI_ROOT, oniPrice } from '@/lib/oni-dragon'
import DragonOrder from '../DragonOrder'
import styles from '../collection.module.css'

type Props = { params: { produit: string } }
const productFor = (id: string) => ONI_PRODUCTS.find(p => p.id === id)
export const dynamicParams = false
export function generateStaticParams() { return ONI_PRODUCTS.map(p => ({ produit: p.id })) }
export function generateMetadata({ params }: Props): Metadata {
  const p = productFor(params.produit)
  if (!p) return {}
  return { title: p.name + ' | Caractère Collection', description: p.copy,
    alternates: { canonical: 'https://www.caracteredz.com' + ONI_ROOT + '/' + p.id },
    openGraph: { images: [p.photos[0].src] } }
}

export default function ProductPage({ params }: Props) {
  const p = productFor(params.produit)
  if (!p) notFound()
  const closer = p.id === COME_CLOSER_ID
  return <main className={styles.page}>
    <header className={styles.header}>
      <Link className={styles.brand} href={ONI_ROOT}>Caractère <span>Collection</span></Link>
      <Link href={ONI_ROOT}>← Tous les modèles</Link>
    </header>
    <section className={styles.catalogue} aria-labelledby="product-title">
      <p className={styles.eyebrow}>{closer ? 'Caractère Collection / Hoodie' : 'ONI DROP / ' + p.family}</p>
      <h1 id="product-title">{p.name}<span>.</span></h1>
      <p className={styles.intro}>{p.copy}{!closer && ' Hoodie zippé et pantalon baggy à bas droit.'}</p>
      <div className={styles.productActions}>
        <strong>{p.price === null ? 'Prix sur demande' : oniPrice(p.price) + (closer ? ' le hoodie' : ' l’ensemble')}</strong>
        <a className={styles.button} href="#commande">{p.price === null ? 'Demander le prix' : 'Choisir ma taille'} <span aria-hidden="true">↓</span></a>
      </div>
      <div className={styles.productPhotos}>
        {p.photos.map((photo, i) => {
          const picture = <Image {...photo} sizes="(max-width: 620px) 100vw, (max-width: 1250px) 50vw, 600px" priority={i === 0} />
          return closer ? <figure key={photo.src}>{picture}<figcaption>{COME_CLOSER_VARIANTS[i]?.name}</figcaption></figure>
            : <Image key={photo.src} {...photo} sizes="(max-width: 620px) 100vw, (max-width: 1250px) 50vw, 600px" priority={i === 0} />
        })}
      </div>
    </section>
    <DragonOrder variants={closer ? COME_CLOSER_VARIANTS : undefined} productId={p.id} productName={p.name} price={p.price} />
    <footer className={styles.footer}><span>© Caractère Collection</span><Link href={ONI_ROOT}>Voir les autres modèles</Link></footer>
  </main>
}
