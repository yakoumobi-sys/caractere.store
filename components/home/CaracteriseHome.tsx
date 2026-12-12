import Link from 'next/link'
import Image from 'next/image'
import { ONI_HOME_PHOTO, ONI_ROOT } from '@/lib/oni-dragon'
import Image from 'next/image'
import Footer from '@/components/layout/Footer'
import ShirtComparison from './ShirtComparison'
import ShirtExamples from './ShirtExamples'
import styles from './Entree.module.css'

export default function CaracteriseHome({ simulation }: { simulation: string }) {
  return <div className={styles.page}>
    <header className={styles.bar}>
      <Link href="/" aria-label="Caractère, accueil">CARACTÈRE.</Link>
      <nav className={styles.quickLinks} aria-label="Découvrir Caractère">
        <Link className={styles.collectionButton} href="/one-piece" style={{background:"#e0301e"}}>
          Hoodies One Piece <span aria-hidden="true">→</span>
        </Link>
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
    <Link className={styles.collectionFeature} href={ONI_ROOT}>
      <div className={styles.collectionPhoto}>
        <Image src={ONI_HOME_PHOTO} alt="" fill sizes="(max-width: 680px) 90vw, 45vw" />
      </div>
      <div className={styles.collectionFeatureCopy}>
        <p>ONI DROP</p>
        <h2>Caractère Collection</h2>
        <span>Voir les ensembles <span aria-hidden="true">→</span></span>
      </div>
    </Link>
    <ShirtComparison simulation={simulation} />
    <Link href="/one-piece" aria-label="Collection One Piece : hoodies Luffy, Zoro, Barbe Blanche, Law et Ace à 3 740 DA" style={{display:"grid",gridTemplateColumns:"minmax(0,1fr) 38%",alignItems:"center",gap:16,margin:"40px auto",maxWidth:1080,width:"calc(100% - 32px)",background:"#0c0a09",color:"#f5efe6",borderRadius:24,overflow:"hidden",textDecoration:"none"}}>
      <span style={{padding:"24px 0 24px 24px"}}>
        <span style={{display:"block",fontSize:"0.7rem",fontWeight:800,letterSpacing:".18em",textTransform:"uppercase",color:"#e8b54a"}}>Nouveau · Collection One Piece</span>
        <span style={{display:"block",marginTop:8,fontSize:"clamp(1.4rem,4.5vw,2.4rem)",fontWeight:900,lineHeight:1,textTransform:"uppercase"}}>Tu deviens ton perso préféré.</span>
        <span style={{display:"block",marginTop:10,fontSize:"0.9rem",color:"#cfc5ba"}}>Luffy, Zoro, Barbe Blanche, Law, Ace · 3 740 DA</span>
        <span style={{display:"inline-block",marginTop:14,padding:"10px 18px",borderRadius:999,background:"#e0301e",color:"#fff",fontWeight:800,fontSize:"0.9rem",whiteSpace:"nowrap"}}>Choisir mon perso →</span>
      </span>
      <Image src="/images/one-piece/look-luffy-lantern.webp" alt="" width={418} height={618} sizes="(max-width:768px) 38vw, 400px" style={{width:"100%",height:"100%",objectFit:"cover",minHeight:220}} />
    </Link>
    </main>
    <details className={styles.links}><summary>Contact et liens utiles</summary><Link className={styles.orderLink} href="/simulation?parcours=equipe">Commander en ligne</Link><Footer compact /></details>
  </div>
}
