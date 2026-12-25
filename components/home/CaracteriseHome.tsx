'use client'

import Image from 'next/image'
import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from 'react'
import { CARACTERISE_PRODUCTS } from '@/lib/caracterise'
import { supabase } from '@/lib/supabase'
import { HomeIcons, Icon } from './HomeIcons'
import './AccueilCaractere.css'

type Product = (typeof CARACTERISE_PRODUCTS)[number]
type ProductId = Product['id']
const atelier = '/images/caracterise/atelier/'
const whatsapp = 'https://wa.me/213557440522'
const messageLink = (message: string) => whatsapp + '?text=' + encodeURIComponent(message)
const concepts = [
  { name: 'Ifri', file: 'ifri', detail: 'Les montagnes du logo Ifri dessinent une ligne de crêtes sur le T-shirt.' },
  { name: 'El Mordjene', file: 'el-mordjene', detail: 'Les courbes chocolat et noisette du logo dessinent un cœur sur le tissu crème.' },
  { name: 'Djezzy', file: 'djezzy', detail: 'On retrouve les trois côtés du triangle de Djezzy dans les lignes blanches sur le flanc.' },
  { name: 'Tasty Crusty', file: 'tasty', detail: 'Les palmiers de Tasty Crusty deviennent une silhouette rose sur fond noir.' },
  { name: 'Hamoud Boualem', file: 'hamoud', detail: 'Le lion de Hamoud Boualem s’étend sur le côté du T-shirt jaune.' },
]
const shirts = [
  { name: 'Yalidine', file: 'tshirt-yalidine' },
  { name: 'Saif Islam', file: 'saif-signature' },
  { name: 'Hichem A51', file: 'hichem-a51' },
]
const order: ProductId[] = ['tshirt', 'polo', 'gilet', 'polo-ml']
const products = [...CARACTERISE_PRODUCTS].sort((a,b) => order.indexOf(a.id) - order.indexOf(b.id))
const disclaimer = 'Concepts créatifs, sans collaboration officielle avec les marques.'

// Utiliser uniquement la couche de mesure existante, sans données de formulaire.
function track(name: string, details: Record<string, string> = {}) {
  const { dataLayer } = window as Window & { dataLayer?: unknown[] }
  if (Array.isArray(dataLayer)) dataLayer.push({ event: 'caractere_' + name, ...details })
}

function requestQuote(e: FormEvent<HTMLFormElement>) {
  e.preventDefault()
  const fields = e.currentTarget.elements
  const input = fields.namedItem('qty') as HTMLInputElement
  const garment = fields.namedItem('garment') as HTMLSelectElement
  const n = input.valueAsNumber
  if (!Number.isSafeInteger(n) || n < 1) {
    input.setCustomValidity('Indiquez un nombre entier de pièces.')
    input.reportValidity()
    return
  }
  track('devis_whatsapp_prepare')
  window.location.assign(messageLink([
    'Bonjour Caractère, je souhaite un devis pour mon équipe.',
    'Vêtement demandé : ' + garment.value + '.',
    'Quantité : ' + n + ' pièce' + (n > 1 ? 's' : '') + '.',
    'Pouvez-vous me confirmer le prix en DA, le délai et les options de marquage ?',
  ].join('\n')))
}

function closeOutside(e: MouseEvent<HTMLDialogElement>) {
  if (e.target !== e.currentTarget) return
  const { left, top, right, bottom } = e.currentTarget.getBoundingClientRect()
  if (e.clientX < left || e.clientX > right || e.clientY < top || e.clientY > bottom) {
    e.currentTarget.close()
  }
}

function Dismiss() {
  return <button type="button" className="iconbtn dismiss" aria-label="Fermer"
    onClick={e => e.currentTarget.closest('dialog')?.close()}><Icon name="x" /></button>
}

function useMobileDock() {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const media = window.matchMedia('(max-width: 760px)')
    const hero = document.getElementById('couverture')!
    const cta = document.getElementById('essayer')!
    const team = document.getElementById('equipes')!
    const end = document.getElementById('derniere-simulation')!
    let frame = 0
    function sync() {
      frame = 0
      if (!media.matches) return setVisible(false)
      const a = cta.getBoundingClientRect()
      const t = team.getBoundingClientRect()
      const h = window.innerHeight
      setVisible(hero.getBoundingClientRect().bottom <= 0 &&
        (a.top >= h - 80 || a.bottom <= 0) && (t.top >= h - 45 || t.bottom <= 0) &&
        end.getBoundingClientRect().top >= h)
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(sync)
    }
    sync()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    window.addEventListener('pageshow', schedule)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      window.removeEventListener('pageshow', schedule)
      cancelAnimationFrame(frame)
    }
  }, [])
  return visible
}

export default function CaracteriseHome({ simulation }: { simulation: string }) {
  const [signedIn, setSignedIn] = useState(false)
  const [classic, setClassic] = useState(false)
  const [logoOnly, setLogoOnly] = useState(false)
  const [concept, setConcept] = useState(concepts[0])
  const [product, setProduct] = useState<Product | null>(null)
  const [shirt, setShirt] = useState(shirts[0])
  const menu = useRef<HTMLDialogElement>(null)
  const picker = useRef<HTMLDialogElement>(null)
  const zoom = useRef<HTMLDialogElement>(null)
  const dock = useMobileDock()
  const accountHref = signedIn ? '/dashboard' : '/auth/login'
  const accountLabel = signedIn ? 'Mon compte' : 'Se connecter'
  const comparison = '/images/caracterise/comparatifs/' + concept.file + '.webp'
  const comparisonAlt = concept.name + ' — comparaison du logo seul et de la version caractérisée'
  const tshirt = product?.id === 'tshirt'
  const photo = tshirt ? atelier + shirt.file + '.webp' : product?.image ?? comparison
  const caption = tshirt ? 'T-shirt · ' + shirt.name : product?.label ?? concept.detail
  const alt = tshirt ? 'T-shirt ' + shirt.name + ', de face et de dos' : product?.alt ?? comparisonAlt

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSignedIn(Boolean(session?.user))
    })
    return () => subscription.unsubscribe()
  }, [])

  // La page serveur a déjà filtré les paramètres de campagne autorisés.
  function simulationFor(id: ProductId) {
    const params = new URLSearchParams(simulation.split('?')[1])
    params.set('product', id)
    return '/simulation?' + params.toString() + '#form-title'
  }

  function choose(e: MouseEvent<HTMLAnchorElement>, zone: string) {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    const simple = classic && zone !== 'concept' && zone !== 'exemple'
    setLogoOnly(simple)
    zoom.current?.close()
    picker.current?.showModal()
    if (picker.current) picker.current.scrollTop = 0
    track('simulation_ouverte', { zone, style: simple ? 'classique' : 'caracterise' })
  }

  function showPhoto(item: Product | null) {
    setProduct(item)
    setShirt(shirts[0])
    zoom.current?.showModal()
    if (zoom.current) zoom.current.scrollTop = 0
  }

  function changeLook(simple: boolean) {
    setClassic(simple)
    track('style_compare', { style: simple ? 'classic' : 'signature' })
  }

  return (
    <div id="cr-home">
      <HomeIcons />
      <a href="#contenu" className="skip">Aller au contenu</a>
      <header id="accueil"><div className="wrap head">
        <a className="brand" href="#accueil" aria-label="Caractère, accueil">CARACTÈRE<span>.</span></a>
        <nav aria-label="Navigation principale">
          <a href="#comparatif">Le concept</a>
          <a href="#pieces">Nos vêtements</a>
          <a href="#equipes">Entreprises</a>
          <a href="/caractere-collection">Collection</a>
          <a href="/live/direct">Top 9 en direct</a>
        </nav>
        <div className="head-right">
          <a className={'iconbtn account' + (signedIn ? ' signed' : '')} href={accountHref} aria-label={accountLabel} title={accountLabel}><Icon name="user" /></a>
          <a className="btn dark head-wa" href={whatsapp} onClick={() => track('contact_whatsapp', { zone: 'nav' })}><Icon name="whatsapp" /> WhatsApp</a>
          <a className="iconbtn nav-trigger" href="#explorer" aria-label="Menu" aria-haspopup="dialog"
            onClick={e => { e.preventDefault(); menu.current?.showModal() }}><Icon name="menu" /></a>
        </div>
      </div></header>
      <main id="contenu">
        <section id="couverture" className="hero" aria-labelledby="titre">
          <div className={classic ? 'shoot show-classic' : 'shoot'}>
            <img className="classic" width={1859} height={846} loading="lazy" src={atelier + 'swalis-classique.webp'}
              alt="Polo noir à manches longues avec le logo Swalis côté cœur." aria-hidden={!classic} />
            <Image className="signature" width={1859} height={846} priority src={atelier + 'swalis-caracterise.webp'}
              alt="Polo Swalis caractérisé, porté de face. Les trois courbes du logo remontent sur le flanc droit, avec un rappel or et blanc à l’épaule." aria-hidden={classic} />
          </div>
          <div className="wrap intro">
            <div className="eyebrow local"><Icon name="location" /> Atelier textile à Alger</div>
            <h1 id="titre">Le vêtement <br />{classic ? 'personnalisé' : 'caractérisé'}<span>.</span></h1>
            <p aria-live="polite">{classic
              ? 'Sur ce polo, le logo se porte côté cœur. Choisissez votre T‑shirt, votre polo ou votre tenue d’équipe.'
              : 'Ici, les trois courbes du logo deviennent les bandes dorées du polo. Et avec votre logo ?'}</p>
            <div id="commande" className="actions">
              <a className="btn choose bright" href={simulation} onClick={e => choose(e, 'hero')}>Ma simulation gratuite</a>
              <a className="under" href="#comparatif">Voir les exemples</a>
            </div>
            <div className="reassure"><Icon name="check" /> Sans engagement <span>·</span> Vous validez avant fabrication</div>
          </div>
          <div className="switch" role="group" aria-label="Comparer les deux styles sur ce polo">
            <button type="button" aria-pressed={!classic} onClick={() => changeLook(false)}>Caractérisé</button>
            <button type="button" aria-pressed={classic} onClick={() => changeLook(true)}>Personnalisé</button>
          </div>
        </section>
        <div className="services">
          <ul className="wrap">
            <li><Icon name="pen" /><span>Design sur mesure</span></li>
            <li><Icon name="shirt" /><span>Dès 1 pièce</span></li>
            <li><Icon name="badge" /><span>Simulation gratuite</span></li>
            <li><Icon name="truck" /><span>Livraison en Algérie</span></li>
          </ul>
        </div>

        <section id="comparatif" className="wrap compare section">
          <div className="explain">
            <div className="eyebrow line">Le concept Caractère</div>
            <h2>Du logo <br />au motif<span>.</span></h2>
            <p>Sur une pièce personnalisée, on imprime votre logo. Sur une pièce <strong>caractérisée</strong>, on reprend ses formes pour dessiner le vêtement.</p>
            <div className="examples" role="group" aria-label="Choisir un concept">
              {concepts.map(item => (
                <button key={item.file} type="button" aria-pressed={concept === item}
                  onClick={() => { setConcept(item); track('exemple_consulte', { concept: item.file }) }}>
                  {item.name}
                </button>
              ))}
            </div>
          </div>
          <figure className="comparison">
            <button type="button" className="see" aria-label="Agrandir le comparatif" onClick={() => showPhoto(null)}>
              <img loading="lazy" src={comparison} width={1400} height={933} alt={comparisonAlt} />
              <span className="zoom"><Icon name="closeup" /></span>
            </button>
            <figcaption aria-live="polite">{concept.detail}</figcaption>
            <small>{disclaimer}</small>
          </figure>
          <div id="essayer" className="example-action">
            <a className="btn choose dark" href={simulation} onClick={e => choose(e, 'concept')}>Essayer avec mon logo</a>
          </div>
        </section>

        <section id="pieces" className="products section">
          <div className="wrap">
            <div className="eyebrow line">Simulation gratuite</div>
            <div className="section-head">
              <h2>Choisissez votre pièce<span>.</span></h2>
              <a className="under" href="/produits">Tout le catalogue</a>
            </div>
            <div className="grid">
              {products.map(item => (
                <article key={item.id} className={'product ' + item.id}>
                  <button type="button" className="picture" aria-label={'Agrandir le modèle ' + item.label} onClick={() => showPhoto(item)}>
                    <img src={item.image} alt={item.alt} loading="lazy" />
                    <span className="zoom"><Icon name="zoom" /></span>
                  </button>
                  <h3>{item.label}</h3>
                  <a className="under pick" href={simulationFor(item.id)} aria-label={'Simuler le modèle ' + item.label}
                    onClick={() => track('article_choisi', { article: item.id })}>Choisir ce modèle</a>
                </article>
              ))}
            </div>
            <p className="other">Un hoodie, une casquette ou une autre idée ? <a className="under" href="/devis-express">Demander un devis</a></p>
          </div>
        </section>
        <section className="steps wrap section" aria-label="Les étapes de votre projet">
          <ol>
            <li><h3>Envoyez votre logo</h3><p>Choisissez la pièce et joignez votre fichier. Confirmez l’envoi sur WhatsApp.</p></li>
            <li><h3>Découvrez le rendu</h3><p>L’atelier prépare votre simulation et vous communique le prix en dinars.</p></li>
            <li><h3>Donnez votre accord</h3><p>Une fois le modèle validé, on fabrique votre tenue à Alger et on vous l’expédie.</p></li>
          </ol>
        </section>
        <section id="equipes" className="team">
          <div className="pro-pic"><img src="/images/campaign/entreprise-uniformes.webp" width="1536" height="1024" alt="Gilet et polos d’équipe avec marquage côté cœur" loading="lazy" /></div>
          <div className="pro-copy">
            <div className="eyebrow line">Caractère Entreprises</div>
            <h2>Habillez <br />votre équipe<span>.</span></h2>
            <p>Indiquez le vêtement et la quantité. Vous pourrez joindre votre logo au message dans WhatsApp.</p>
            <form className="quick" action="/devis-express" onSubmit={requestQuote}>
              <div className="fields">
                <label>Vêtement<span className="select"><select id="garment" name="garment" aria-label="Vêtement">
                      <option>Polos</option>
                      <option>T-shirts</option>
                      <option>Hoodies</option>
                      <option>Gilets</option>
                      <option>Tabliers</option>
                      <option>Tenues de travail</option>
                      <option>Plusieurs modèles</option>
                      <option>À définir</option>
                </select><Icon name="chev" /></span></label>
                <label>Quantité<input id="qty" name="qty" onInput={e => e.currentTarget.setCustomValidity('')} inputMode="numeric" type="number" min="1" step="1" placeholder="Ex. 30" required /></label>
              </div>
              <button className="btn bright" type="submit"><Icon name="whatsapp" /> Demander un devis sur WhatsApp</button>
              <small>Le message s’ouvre dans WhatsApp. À vous de confirmer l’envoi.</small>
            </form>
            <div className="more-pro">
              <a className="under" href="/entreprises/commande">Configurer les tailles et couleurs</a>
              <a className="under" href="/entreprises">Offre entreprises</a>
            </div>
          </div>
        </section>
        <section id="questions" className="faq section wrap">
          <div><div className="eyebrow line">Questions fréquentes</div><h2>Avant de <br />commander<span>.</span></h2></div>
          <div className="qa">
            <details>
              <summary>Combien coûte une tenue ?<Icon name="plus" /></summary><p>Le tarif dépend de la pièce, du nombre d’exemplaires et du marquage. Indiquez ces détails pour recevoir un <a href="/devis-express">devis en dinars</a> avant de commander.</p>
            </details>
            <details>
              <summary>Est-ce possible pour une seule pièce ?<Icon name="plus" /></summary><p>Oui. L’atelier travaille à partir d’une pièce. Pour équiper toute une équipe, vous pouvez aussi <a href="/entreprises/commande">configurer une commande groupée</a> avec plusieurs tailles.</p>
            </details>
            <details>
              <summary>Quel fichier envoyer pour mon logo ?<Icon name="plus" /></summary><p>Utilisez un fichier PNG, JPG, WebP ou PDF de 4 Mo maximum. Si vous ne l’avez pas sous la main, <a href="https://wa.me/213557440522">écrivez-nous sur WhatsApp</a> pour expliquer votre idée.</p>
            </details>
            <details>
              <summary>La simulation m’engage-t-elle à commander ?<Icon name="plus" /></summary><p>Non. L’équipe prépare une proposition gratuite à partir de votre logo. Vous découvrez le visuel et le prix avant de vous décider. La fabrication commence après votre accord.</p>
            </details>
            <details>
              <summary>Où livrez-vous et sous quel délai ?<Icon name="plus" /></summary><p>Nous expédions depuis Alger vers toutes les wilayas. Le délai dépend du modèle, de la quantité et de la destination. Si vous avez une date à respecter, précisez-la dans votre demande.</p>
            </details>
          </div>
        </section>
        <section className="last" id="derniere-simulation">
          <div className="wrap">
            <h2>Et avec votre logo ?</h2>
            <a className="btn choose dark" href={simulation} onClick={e => choose(e, 'bas')}>Ma simulation gratuite</a>
          </div>
        </section>
      </main>

      <footer id="explorer">
        <div className="wrap">
          <div className="foot-top">
            <div>
              <a className="brand" href="#accueil" aria-label="Caractère, accueil">CARACTÈRE<span>.</span></a><p>Atelier textile à Aïn Benian, Alger.<br />Impression DTF, broderie et sérigraphie.</p>
              <a href="https://instagram.com/mycaractere" className="social"><Icon name="insta" /> @mycaractere</a></div>
            <div><h3>La boutique</h3>
              <a href="/produits">Catalogue</a>
              <a href="/caractere-collection">Caractère Collection</a>
              <a href="/collection">Toutes les collections</a>
              <a href="/one-piece">Hoodies One Piece</a>
              <a href="/kit-creatif">Caractère DIY</a>
              <a href="/privilege">Privilège</a></div>
            <div><h3>Professionnels</h3>
              <a href="/entreprises">Tenues d’entreprise</a>
              <a href="/entreprises/commande">Configurateur</a>
              <a href="/print-on-demand">Créer sa marque</a>
              <a href="/comment-ca-marche">Comment ça marche</a>
              <a href="/live/direct">Top 9 en direct</a>
              <a href="/live">Espace marques</a></div>
            <div><h3>Nous contacter</h3>
              <a href="/devis-express">Devis express</a>
              <a href="https://wa.me/213557440522">Simulation · 05 57 44 05 22</a>
              <a href="https://wa.me/213784463207">SAV · 07 84 46 32 07</a>
              <a href="https://wa.me/213776886556">Réclamations · 07 76 88 65 56</a></div>
          </div>
          <nav className="sectors" aria-label="Tenues par secteur">
            <a href="/entreprises/restauration-hotellerie">Restauration et hôtellerie</a>
            <a href="/entreprises/sante-cliniques">Santé et cliniques</a>
            <a href="/entreprises/btp-construction">BTP et construction</a>
            <a href="/entreprises/commerce-retail">Commerce et vente</a>
          </nav>
          <div className="legal"><span>© 2026 Caractère Store</span>
            <a href="/mentions-legales">Mentions légales</a>
            <a href="/avis">Avis clients</a>
            <a href={accountHref}>{accountLabel}</a>
          </div>
        </div>
      </footer>
      <div className="dock" hidden={!dock}>
        <a className="btn choose dark" href={simulation} onClick={e => choose(e, 'mobile')}>Ma simulation gratuite</a>
        <a className="iconbtn" href={whatsapp} aria-label="Ouvrir WhatsApp" onClick={() => track('contact_whatsapp', { zone: 'mobile' })}><Icon name="whatsapp" /></a>
      </div>

      <dialog className="drawer" ref={menu} onClick={closeOutside} aria-labelledby="menu-title">
        <Dismiss />
        <h2 id="menu-title">Explorer</h2>
        <nav onClick={() => menu.current?.close()} aria-label="Toutes les rubriques">
          <a href="#comparatif">Le concept</a>
          <a href="#pieces">Nos vêtements</a>
          <a href="#equipes">Entreprises</a>
          <a href="/caractere-collection">Collection</a>
          <a href="/produits">Catalogue complet</a>
          <a href="/live/direct">Top 9 en direct</a>
          <a href="/live">Espace marques</a>
          <a href="/print-on-demand">Créer sa marque</a>
          <a href="/kit-creatif">Caractère DIY</a>
          <a href="/devis-express">Devis express</a>
          <a href="/avis">Avis clients</a>
          <a href="#questions">Questions fréquentes</a>
          <a href={accountHref}>{accountLabel}</a>
        </nav>
      </dialog>
      <dialog className="selector" ref={picker} onClick={closeOutside} aria-labelledby="choose-title">
        <Dismiss />
        <div className="eyebrow line">Simulation gratuite</div>
        <h2 id="choose-title">Sur quelle pièce ?</h2>
        <p>{logoOnly
          ? 'Logo seul. Choisissez votre vêtement, puis joignez votre logo au message dans WhatsApp.'
          : 'Sélectionnez votre vêtement pour joindre votre logo. L’atelier vous répond sur WhatsApp.'}</p>
        <div className="picker">
          {products.map(item => (
            <a key={item.id} className={'option pick ' + item.id}
              href={logoOnly ? messageLink('Bonjour Caractère, je souhaite une simulation gratuite avec mon logo seul.\nModèle : ' + item.label + '.\nJe vais joindre mon logo ici.') : simulationFor(item.id)}
              onClick={() => { track('article_choisi', { article: item.id }); picker.current?.close() }}>
              <img src={item.image} alt="" loading="lazy" />
              <b>{item.label}</b>
            </a>
          ))}
        </div>
        <div className="alternate">
          <a href="/devis-express" className="under">Autre vêtement</a>
          <a className="under" href={messageLink('Bonjour Caractère, pouvez-vous me conseiller pour une simulation gratuite ?')}>Je n’ai pas mon logo</a>
        </div>
      </dialog>
      <dialog className="lightbox" ref={zoom} onClick={closeOutside} aria-label="Voir le modèle en grand">
        <Dismiss />
        <img className="full" src={photo} alt={alt} loading="lazy" />
        <div className="legend">
          <div><strong>{caption}</strong><p>{product ? (tshirt ? 'Vue de face et de dos' : alt) : disclaimer}</p></div>
          {product
            ? <a className="btn dark" href={simulationFor(product.id)} onClick={() => track('article_choisi', { article: product.id })}>Choisir ce modèle</a>
            : <a className="btn dark" href={simulation} onClick={e => choose(e, 'exemple')}>Essayer avec mon logo</a>}
        </div>
        {tshirt && (
          <div className="other-views" role="group" aria-label="Choisir un T-shirt">
            {shirts.map(item => <button type="button" key={item.file} aria-pressed={item === shirt} onClick={() => setShirt(item)}>{item.name}</button>)}
          </div>
        )}
      </dialog>
    </div>
  )
}
