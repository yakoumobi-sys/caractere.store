import { link } from './rules.mjs?v=1'

export function node(tag, cls, text = '') {
  const e = document.createElement(tag)
  e.className = 'ct9-' + cls
  if (text) e.textContent = text
  return e
}
export function button(cls, text, fn) {
  const el = node('button', cls, text)
  el.type = 'button'
  el.addEventListener('click', fn)
  return el
}
export function image(src, name) {
  const pic = node('img', 'logo')
  pic.alt = name
  pic.src = src
  pic.onerror = () => pic.replaceWith(node('b', 'logotype', name))
  return pic
}
function action(text, url, cls = 'primary') {
  const a = node('a', cls, text)
  a.href = url
  if (url.startsWith('https:')) {
    a.target = '_blank'
    a.rel = 'noopener noreferrer'
  }
  return a
}
export const money = (n) => new Intl.NumberFormat('fr-DZ', { maximumFractionDigits: 0 }).format(n) + ' DA'
export const contact = (message) => 'https://wa.me/213542745412?text=' + encodeURIComponent(message)
const preferQuiet = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export function celebrate(container, brand, ms, finish, preview = false) {
  const wrap = node('div', 'ceremony')
  wrap.style.setProperty('--duration', ms + 'ms')
  const wall = node('div', 'wall')
  for (let i = 0; i < 9; i++) {
    const tile = node('span', 'shard')
    tile.style.setProperty('--i', String((i % 3) + Math.floor(i / 3)))
    wall.append(tile)
  }
  const art = node('div', 'victory')
  art.append(node('small', 'crown', preview ? 'Simulation privée · N° 1' : 'Nouveau N° 1'))
  if (brand.logo) art.append(image(brand.logo, brand.name))
  art.append(
    node('strong', 'winner', brand.name),
    node('span', 'tagline', preview ? 'Ta marque à la une du Top 9' : 'prend la tête du Top 9'),
  )
  wrap.append(wall, art, node('div', 'progress'))
  container.append(wrap)
  if (!preferQuiet() && wrap.animate) {
    for (let i = 0; i < 42; i++) {
      const piece = node('span', 'confetti')
      piece.style.left = ((i * 37) % 101) + '%'
      piece.style.backgroundColor = ['#ffcb25', '#fff4b7', '#77c8ff', '#fff'][i % 4]
      wrap.append(piece)
      piece.animate(
        Array.from({ length: 14 }, (_, k) => {
          const t = k / 13
          return {
            opacity: Math.min(t * 12, (1 - t) * 13, 1),
            transform:
              'translate3d(' +
              Math.sin(i + t * 10) * 18 +
              'px,' +
              (-28 + (container.clientHeight + 70) * (0.25 * t + 0.75 * t * t)) +
              'px,0) rotate(' +
              t * (540 + i * 9) +
              'deg) rotateX(' +
              t * 750 +
              'deg)',
          }
        }),
        {
          duration: 3000 + (i % 5) * 405,
          delay: 450 + (i % 12) * 195 + (i % 4 === 0 ? 4500 : 0),
          fill: 'both',
        },
      )
    }
  }
  let ended = false
  const stop = () => {
    if (ended) return
    ended = true
    clearTimeout(timer)
    wrap.remove()
    finish?.()
  }
  const timer = setTimeout(stop, ms)
  return stop
}

export function panels(state, track, origin) {
  let active,
    cleanup = () => {}
  function close() {
    if (!active) return
    const box = active
    active = null
    cleanup()
    cleanup = () => {}
    box.close()
    box.remove()
  }
  function dialog(title) {
    close()
    const box = node('dialog', 'dialog')
    box.setAttribute('aria-label', title)
    box.addEventListener('cancel', (e) => {
      e.preventDefault()
      close()
    })
    box.addEventListener('click', (e) => {
      if (e.target === box) close()
    })
    const body = node('div', 'sheet')
    box.append(body)
    document.body.append(box)
    active = box
    const head = node('div', 'sheetHead')
    const exit = button('close', '×', close)
    exit.setAttribute('aria-label', 'Fermer')
    head.append(node('b', 'heading', title), exit)
    body.append(head)
    box.showModal()
    return body
  }
  function brand(ad) {
    if (!ad || active) return
    const body = dialog(ad.name)
    track('open', ad.id)
    const screen = node('div', 'screen')
    const sub = node('p', 'offer', ad.offer || ad.name)
    body.append(screen, sub)
    const href = link(ad.url)
    if (href) {
      const host = new URL(href).hostname
      const cta = action(
        host === 'wa.me' || host.endsWith('.whatsapp.com')
          ? 'Contacter sur WhatsApp'
          : /(^|\.)instagram\.com$/.test(host)
            ? 'Voir sur Instagram'
            : 'Découvrir l’offre',
        href,
      )
      cta.onclick = () => track('click', ad.id, true)
      body.append(cta)
    }
    const animation = () => {
      screen.className = 'ct9-screen ct9-auto'
      const art = node('div', 'kinetic')
      art.append(node('span', 'kicker', ad.rank ? 'TOP 9  /  N° ' + ad.rank : 'CARACTÈRE AGENCY'))
      if (ad.logo) art.append(image(ad.logo, ad.name))
      art.append(node('strong', 'winner', ad.name))
      if (ad.offer) art.append(node('span', 'tagline', ad.offer))
      screen.replaceChildren(art, node('div', 'progress'))
    }
    if (!ad.video) {
      animation()
      return
    }
    const video = node('video', 'video')
    video.controls = true
    video.playsInline = true
    video.preload = 'metadata'
    let started = false,
      done = false,
      failed = false
    function fallback() {
      if (failed || !video.isConnected) return
      failed = true
      video.pause()
      animation()
    }
    const timeout = setTimeout(() => {
      if (video.readyState < 2) fallback()
    }, 9000)
    video.onloadedmetadata = () =>
      screen.classList.toggle('ct9-landscape', video.videoWidth > video.videoHeight)
    video.onplaying = () => {
      if (!started) {
        started = true
        track('play', ad.id)
      }
    }
    function complete() {
      if (started && !done) {
        done = true
        track('complete', ad.id)
      }
    }
    video.ontimeupdate = () => {
      if (video.currentTime >= 15) {
        video.pause()
        complete()
      }
    }
    video.onended = complete
    video.onerror = fallback
    video.src = '/api/top9/video?file=' + encodeURIComponent(ad.video)
    screen.append(video)
    video.play().catch(() => {}) // Native controls remain accessible if playback needs another tap.
    cleanup = () => {
      clearTimeout(timeout)
      video.onerror = null
      video.pause()
      video.removeAttribute('src')
      video.load()
    }
  }

  function offers() {
    const body = dialog('Espace marques')
    body.append(node('h2', 'title', 'Ta marque dans le Top 9'))
    const price = state()?.price
    const name = node('input', 'name')
    name.placeholder = 'Nom de ta marque'
    name.maxLength = 42
    name.setAttribute('aria-label', 'Nom de ta marque')
    name.autocomplete = 'organization'
    const file = node('input', 'file')
    file.type = 'file'
    file.accept = 'image/jpeg,image/png,image/webp'
    const label = node('label', 'select', 'Ajouter mon logo')
    label.append(file)
    const info = node('p', 'info', 'Simulation locale et gratuite. Aucun envoi de fichier.')
    const preview = node('div', 'preview')
    preview.hidden = true
    const tryIt = button('primary', 'Simuler la première place', () => {
      if (!name.value.trim() && !logo) {
        info.textContent = 'Ajoute le nom de ta marque ou un logo.'
        name.focus()
        return
      }
      track('preview', 'agency')
      const who = name.value.trim() || 'Ta marque'
      preview.hidden = false
      preview.replaceChildren()
      let stop
      const showResult = () => {
        const heading = node('div', 'sample')
        heading.append(node('span', 'badge', 'Aperçu · N° 1'))
        if (logo) heading.append(image(logo, who))
        heading.append(node('strong', 'winner', who))
        preview.replaceChildren(heading)
        tryIt.disabled = false
        tryIt.textContent = 'Revoir l’animation'
        label.hidden = false
        name.hidden = false
      }
      name.hidden = true
      label.hidden = true
      tryIt.disabled = true
      stop = celebrate(preview, { name: who, logo }, 15000, showResult, true)
      preview.append(button('skip', 'Passer', stop))
      cleanup = stop
      body.scrollTop = 0
    })
    let logo = '',
      seq = 0
    file.onchange = () => {
      const data = file.files[0],
        sequence = ++seq
      if (!data) return
      logo = ''
      preview.hidden = true
      const fail = () => {
        if (sequence === seq) {
          info.textContent = 'Utilise une image PNG, JPG ou WebP de moins de 4 Mo.'
          tryIt.disabled = false
        }
      }
      if (!/^image\/(png|jpeg|webp)$/.test(data.type) || data.size > 4000000) {
        fail()
        return
      }
      tryIt.disabled = true
      const reader = new FileReader()
      reader.onerror = fail
      reader.onload = () => {
        const im = new Image()
        im.onerror = fail
        im.onload = () => {
          if (sequence !== seq) return
          if (!im.naturalWidth || im.naturalWidth * im.naturalHeight > 24000000) {
            fail()
            return
          }
          logo = im.src
          label.firstChild.textContent = 'Changer de logo'
          info.textContent = 'Logo prêt. Il reste sur cet appareil.'
          tryIt.disabled = false
        }
        im.src = reader.result
      }
      reader.readAsDataURL(data)
    }
    body.append(name, label, preview, tryIt, info)
    function plan(title, amount, desc, cta) {
      const row = node('div', 'plan')
      const top = node('div', 'planTitle')
      top.append(node('strong', 'planName', title), node('b', 'price', amount))
      row.append(top, node('p', 'detail', desc), cta)
      body.append(row)
    }
    function request(kind) {
      const text = () =>
        'Salam, je souhaite réserver la formule ' +
        kind +
        ' du Top 9 de Caractère' +
        (name.value.trim() ? ' pour ' + name.value.trim() : '') +
        '. Quels créneaux sont disponibles ?'
      const cta = action('Demander un créneau sur WhatsApp', contact(text()), 'cta')
      cta.onclick = () => {
        cta.href = contact(text())
        track('click', 'agency', true)
      }
      return cta
    }
    plan(
      'Découverte',
      price ? money(price) : 'Tarif sur demande',
      '3 passages de 15 s en bandeau sur 30 min, sans enchère. Lien commercial et bilan. Réservation après confirmation de la régie.',
      request('Découverte'),
    )
    const bid = action('Choisir ma place', '/live', 'cta')
    if (origin === 'market')
      bid.onclick = (e) => {
        e.preventDefault()
        close()
        document.querySelector('.lobby .picker')?.scrollIntoView({ block: 'center' })
      }
    plan(
      'Top 9',
      state()?.entry != null ? 'Dès ' + money(state().entry) : 'Enchère',
      '60 s minimum dès l’affichage, puis jusqu’à la relève. Envoie ton spot de 15 s à la régie pour le faire associer à ton logo.',
      bid,
    )
    plan(
      'Premium',
      'Sur devis',
      '10 minutes de bandeau exclusif, animation et relais en story à convenir avec la régie. Les rangs restent indépendants.',
      request('Premium'),
    )
    body.append(
      action(
        'Envoyer un spot à la régie',
        contact('Salam, je souhaite transmettre le spot vidéo de ma marque pour le Top 9.'),
        'cta',
      ),
    )
  }
  return { brand, offers, close, isOpen: () => !!active }
}
