import Link from 'next/link'
import ConversionPopup from './ConversionPopup'
import { ONI_HOME_PHOTO, ONI_ROOT } from '@/lib/oni-dragon'
import { CARACTERISE_PRODUCTS } from '@/lib/caracterise'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import { Icon } from '@/components/layout/Studio'
import ShirtComparison from './ShirtComparison'
import ShirtExamples from './ShirtExamples'
import s from './Entree.module.css'

const pieces = [
  ['tshirt','T-shirt'],['polo','Polo'],['hoodie','Hoodie'],['gilet','Gilet'],['casquette','Casquette'],['tote-bag','Tote bag'],
]
const services = [
  ['shirt','Dès une pièce'], ['design','Design sur mesure'], ['check','Aperçu avant fabrication'], ['truck','Livraison dans les 58 wilayas'],
] as const
const questions = [
  ['Comment demander ma simulation ?', 'Choisissez un vêtement, ajoutez votre logo et confirmez votre message sur WhatsApp. L’atelier prépare une proposition gratuite, sans engagement. Vous validez le visuel avant la fabrication.'],
  ['Combien coûte une tenue personnalisée ?', 'Le prix dépend du vêtement, du nombre de pièces et du marquage. Indiquez votre quantité dans le devis express pour recevoir un tarif adapté à votre projet.'],
  ['Peut-on commander une seule pièce ?', 'Oui, vous pouvez personnaliser une seule pièce ou équiper toute une équipe. Pour une série, précisez les tailles et les couleurs dans votre demande.'],
  ['Quel fichier envoyer pour mon logo ?', 'Un fichier PNG, JPG, WebP ou PDF de 4 Mo maximum. Privilégiez votre original en haute définition. Si vous ne l’avez pas sous la main, écrivez-nous sur WhatsApp.'],
]
export default function CaracteriseHome({ simulation }: { simulation: string }) {
  function simulationFor(id: string) {
    const params = new URLSearchParams(simulation.split('?')[1])
    if (!CARACTERISE_PRODUCTS.some(p => p.id === id)) params.delete('gamme')
    params.set('product', id)
    return '/simulation?' + params.toString()
  }
  return <div className={s.page}>
    <a href="#contenu" className={s.skip}>Aller au contenu</a>
    <Navbar />
    <main id="contenu">
      <ShirtExamples urls={Object.fromEntries(['tshirt','polo','hoodie'].map(id => [id,simulationFor(id)]))}/>
      <div className={s.trust}>
        <ul className={s.wrap}>
          {services.map(([icon,label]) => <li key={label}><Icon name={icon} size={24}/>{label}</li>)}
        </ul>
      </div>
      <section className={s.wrap} id="pieces" aria-labelledby="piece-title">
        <div className={s.sectionHead}>
          <h2 id="piece-title">À personnaliser</h2>
          <Link href="/produits" className={s.textLink}>Tout le catalogue <Icon name="arrow" size={17}/></Link>
        </div>
        <div className={s.products}>
          {pieces.map(([id,name]) => <Link key={id} className={s.product} href={simulationFor(id)} prefetch={false}>
            <div className={s.photo}><img alt="" src={'/images/studio/base-'+id+'.webp'} loading="lazy" decoding="async"/></div>
            <div>{name}<Icon name="corner" size={16}/></div>
          </Link>)}
        </div>
      </section>
      <ShirtComparison simulation={simulation}/>
      <section className={s.wrap} aria-labelledby="projets">
        <div className={s.sectionHead}><h2 id="projets">Chez Caractère</h2></div>
        <div className={s.features}>
          <Link href="/entreprises" className={s.feature}>
            <img src="/images/campaign/entreprise.webp" alt="Équipe en tenues de travail personnalisées dans un atelier" loading="lazy"/>
            <div><small>Entreprises</small><h3>Habiller mon équipe</h3></div><Icon name="corner" size={28}/>
          </Link>
          <Link href={ONI_ROOT} className={s.feature}>
            <img src={ONI_HOME_PHOTO} alt="Hoodie noir à motif dragon sur la manche" loading="lazy"/>
            <div><small>Caractère Collection</small><h3>Voir la collection</h3></div><Icon name="corner" size={28}/>
          </Link>
          <Link href="/print-on-demand" className={s.row}>Créer ma marque<Icon name="corner"/></Link>
          <Link href="/kit-creatif" className={s.row}>Personnaliser chez moi<Icon name="corner"/></Link>
        </div>
      </section>
      <section className={s.faq} aria-labelledby="aide">
        <div className={s.wrap}>
          <div><h2 id="aide">Questions fréquentes</h2><Link className={s.textLink} href="/guides">Nos guides <Icon name="arrow" size={16}/></Link></div>
          <div>{questions.map(([question,answer]) => <details key={question}>
            <summary>{question}<Icon name="plus"/></summary><p>{answer}</p>
          </details>)}</div>
        </div>
      </section>
      <section className={s.final}>
        <div className={s.wrap}>
          <h2>On essaie avec votre logo ?</h2>
          <Link href={simulation} className={s.cta}>Simulation gratuite <Icon name="arrow"/></Link>
        </div>
      </section>
    </main>
    <Footer compact/>
    <ConversionPopup urls={Object.fromEntries(['tshirt','polo','hoodie','gilet'].map(id => [id, simulationFor(id)]))}/>
  </div>
}
