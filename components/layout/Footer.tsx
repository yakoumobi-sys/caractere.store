import Link from 'next/link'
import { SECTEURS } from '@/lib/entreprises-data'
import { Brand, Icon } from './Studio'
import s from './Footer.module.css'

const groups = [
  { name:'Personnaliser', links:[
    ['Catalogue','/produits'],['Simulation gratuite','/simulation'],['Configurateur','/configurateur'],
    ['Devis express','/devis-express'],['Créer sa marque','/print-on-demand'],['Kit créatif DIY','/kit-creatif'],
  ] },
  { name:'Entreprises', links:[
    ['Tenues professionnelles','/entreprises'],['Commande en équipe','/entreprises/commande'],
    ...SECTEURS.slice(0,4).map(sector => [sector.nom,'/entreprises/'+sector.slug]),
  ] },
  { name:'Découvrir', links:[
    ['Caractère Collection','/caractere-collection'],['Toutes les collections','/collection'],['Hoodies One Piece','/one-piece'],
    ['Privilège','/privilege'],['Avis clients','/avis'],['Guides','/guides'],['Comment ça marche','/comment-ca-marche'],
  ] },
]
const contacts = [
  ['Simulations et devis','05 57 44 05 22','213557440522'],
  ['Service client et SAV','07 84 46 32 07','213784463207'],
  ['Réclamations','07 76 88 65 56','213776886556'],
]

export default function Footer({compact=false}:{compact?:boolean}={}) {
  return <footer id="explorer" className={s.root}>
    <div className={s.wrap}>
      {!compact && <div className={s.project}><h2>Un projet en tête ?</h2><Link href="/devis-express">Demander un devis <Icon name="arrow"/></Link></div>}
      <div className={s.main}>
        <div className={s.identity}>
          <Brand/>
          <p>Atelier textile à Alger.<br/>Impression DTF, broderie et sérigraphie.</p>
          <a href="https://instagram.com/mycaractere" target="_blank" rel="noopener noreferrer">@mycaractere <Icon name="corner" size={14}/></a>
        </div>
        {groups.map(group => <nav key={group.name} aria-label={group.name}>
          <strong>{group.name}</strong>
          {group.links.map(([name,href]) => <Link key={href} href={href} prefetch={false}>{name}</Link>)}
        </nav>)}
      </div>
      <div className={s.contacts}>
        {contacts.map(([service,tel,num]) => <a key={num} href={'https://wa.me/'+num} target="_blank" rel="noopener noreferrer">
          <strong>{service} <Icon name="corner" size={15}/></strong>{tel}
        </a>)}
      </div>
      <div className={s.base}>
        <span>© {new Date().getFullYear()} Caractère · Alger, Algérie</span>
        <Link href="/mentions-legales" prefetch={false}>Mentions légales</Link>
        <Link href="/auth/login" prefetch={false}>Se connecter</Link>
      </div>
    </div>
  </footer>
}
