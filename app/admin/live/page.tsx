'use client'
import { useEffect, useState, type FormEvent } from 'react'
import { adminFetch } from '@/lib/adminFetch'
import { day, defaults, configFrom, events, type Config, type Ad } from '@/lib/top9'
import type { board, Report } from '@/lib/top9-server'
import { story } from './story'
import styles from './regie.module.css'

type Dashboard = {
  config: Config
  live: Awaited<ReturnType<typeof board>> | null
  date: string
  rows: Report[] | null
  stats: boolean
}
const empty: Ad = { type: 'spot', id: '', name: '', offer: '', url: '', start: 0, video: '' }
const labels = [
  'Cases vues',
  'Bandeaux vus',
  'Ouvertures',
  'Lectures vidéo',
  'Vidéos terminées',
  'Clics sortants',
  'Simulations',
  'Clics enchères',
]
const kinds = { spot: 'Logo du Top 9', pack: 'Découverte', premium: 'Premium' }
const localTime = (time: number) => new Date(time + 3600000).toISOString().slice(0, 16)
const api = '/api/admin/live'
async function request(path: string, opts?: RequestInit) {
  const r = await adminFetch(path, { cache: 'no-store', ...opts })
  const data = await r.json().catch(() => null)
  if (!r.ok || !data) throw Error(data?.error || 'Vérifie ta session administrateur et la connexion.')
  return data
}
function csv(date: string, rows: Report[]) {
  const value = (s: string) => '"' + s.replace(/^[=+\-@\t\r]/, "'$&").replace(/"/g, '""') + '"'
  const lines = [
    ['Jour', 'Marque', ...labels],
    ...rows.map((r) => [date, r.name, ...events.map((e) => String(r.counts[e] || 0))]),
  ]
  const href = URL.createObjectURL(
    new Blob(['\ufeff' + lines.map((line) => line.map(value).join(';')).join('\r\n')], {
      type: 'text/csv;charset=utf-8',
    }),
  )
  const a = document.createElement('a')
  a.href = href
  a.download = 'top9-' + date + '.csv'
  a.click()
  setTimeout(() => URL.revokeObjectURL(href), 30000)
}

async function validate(file: File) {
  if (file.size > 4000000 || !['video/mp4', 'video/webm'].includes(file.type))
    throw Error('Choisis une vidéo MP4 ou WebM de 4 Mo maximum.')
  const video = document.createElement('video'),
    url = URL.createObjectURL(file)
  try {
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => reject(Error('Lecture du fichier impossible.')), 8000)
      video.preload = 'metadata'
      video.onloadedmetadata = () => {
        clearTimeout(timer)
        resolve()
      }
      video.onerror = () => {
        clearTimeout(timer)
        reject(Error('Vidéo illisible dans ce navigateur.'))
      }
      video.src = url
    })
    if (!video.videoWidth || !Number.isFinite(video.duration) || video.duration <= 0 || video.duration > 15.1)
      throw Error('La durée du spot doit être de 15 secondes maximum.')
  } finally {
    URL.revokeObjectURL(url)
  }
}

export default function LiveAdmin() {
  const [data, setData] = useState<Dashboard | null>(null)
  const [config, setConfig] = useState<Config>(defaults)
  const [edit, setEdit] = useState<Ad>(empty)
  const [file, setFile] = useState<File | null>(null)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('Chargement de la régie…')
  const [error, setError] = useState('')
  const [date, setDate] = useState(() => day(Date.now()))
  const [epoch, setEpoch] = useState(0)
  const [price, setPrice] = useState('')
  const [remove, setRemove] = useState('')
  const run = async (task: () => Promise<void>) => {
    setError('')
    setNotice('')
    setBusy(true)
    try {
      await task()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Opération impossible.')
    } finally {
      setBusy(false)
    }
  }
  useEffect(() => {
    let cancelled = false
    request(api)
      .then((d: Dashboard) => {
        if (cancelled) return
        setData(d)
        setConfig(d.config)
        setPrice(String(d.config.price ?? ''))
        setNotice('')
      })
      .catch((e) => {
        if (!cancelled) {
          setNotice('')
          setError(e.message)
        }
      })
    return () => {
      cancelled = true
    }
  }, [])
  function reset(item = empty) {
    setEdit(item)
    setFile(null)
    setEpoch((n) => n + 1)
    setRemove('')
  }
  async function save(next: Config) {
    const result = await request(api, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(configFrom(next)),
    })
    setConfig(result.config)
    setNotice('Modifications enregistrées. Le plateau se met à jour automatiquement.')
  }
  function submit(e: FormEvent) {
    e.preventDefault()
    run(async () => {
      const ad = { ...edit, id: edit.id || (edit.type === 'spot' ? '' : crypto.randomUUID()) }
      const remaining = config.ads.filter((a) => a.id !== ad.id)
      configFrom({ ...config, ads: [...remaining, ad] })
      if (file) {
        await validate(file)
        const form = new FormData()
        form.append('video', file)
        ad.video = (await request(api, { method: 'POST', body: form })).video
      }
      await save({ ...config, ads: [...remaining, ad] })
      reset()
    })
  }
  const result = data?.live?.result
  const live = data?.live
  const existing = config.ads.find((a) => a.id === edit.id)
  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <small>CARACTÈRE AGENCY</small>
          <h1>Régie du Top 9</h1>
        </div>
        <a href="/live/direct" target="_blank" rel="noreferrer">
          Voir le plateau
        </a>
      </div>
      <div aria-live="polite" className={styles.notice}>
        {busy ? 'En cours…' : notice}
        {error && <strong role="alert">{error}</strong>}
      </div>
      {data && (
        <>
          <section>
            <h2>Offre Découverte</h2>
            <p>
              Trois passages de 15 secondes sur 30 minutes. La régie confirme la demande sur WhatsApp avant de
              programmer les passages. Les enchères gardent leurs propres prix.
            </p>
            <div className={styles.line}>
              <label>
                Prix fixe en DA
                <input
                  type="number"
                  placeholder="Sur demande"
                  min="1"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                />
              </label>
              <button
                disabled={busy}
                onClick={() => run(() => save({ ...config, price: price ? Number(price) : null }))}
              >
                Enregistrer le tarif
              </button>
              <button
                disabled={busy}
                className={styles.secondary}
                onClick={() => run(() => save({ ...config, enabled: !config.enabled }))}
              >
                {config.enabled ? 'Désactiver les ajouts' : 'Réactiver les ajouts'}
              </button>
            </div>
            <p>
              {config.enabled ? 'Les ajouts sont activés.' : 'Plateau classique actif.'}{' '}
              <a href="/live/direct?classique=1" target="_blank" rel="noreferrer">
                Ouvrir la version classique
              </a>
            </p>
          </section>
          <div className={styles.columns}>
            <section>
              <h2>{existing ? 'Modifier la campagne' : 'Nouvelle campagne'}</h2>
              <form onSubmit={submit} key={epoch}>
                <label>
                  Diffusion
                  <select
                    value={edit.type}
                    onChange={(e) => reset({ ...empty, type: e.target.value as Ad['type'] })}
                  >
                    {Object.entries(kinds).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </label>
                {edit.type === 'spot' ? (
                  <>
                    <label>
                      Annonce actuellement affichée
                      <select
                        required
                        value={edit.id}
                        onChange={(e) => {
                          const m = live?.brands.find((a) => a.id === e.target.value)
                          reset(
                            config.ads.find((a) => a.id === m?.id) || {
                              ...empty,
                              id: m?.id || '',
                              name: m?.name || '',
                            },
                          )
                        }}
                      >
                        <option value="">Choisir une marque</option>
                        {existing && !live?.brands.some((b) => b.id === edit.id) && (
                          <option value={edit.id}>{edit.name} · hors plateau</option>
                        )}
                        {live?.brands.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.name} · {b.id.slice(0, 6)}
                          </option>
                        ))}
                      </select>
                    </label>
                    <p>
                      Le spot suit uniquement cette annonce. Le prochain occupant garde son propre contenu.
                    </p>
                  </>
                ) : (
                  <>
                    <label>
                      Marque
                      <input
                        required
                        maxLength={80}
                        value={edit.name}
                        onChange={(e) => setEdit({ ...edit, name: e.target.value })}
                      />
                    </label>
                    <label>
                      Début à Alger
                      <input
                        required
                        type="datetime-local"
                        value={edit.start ? localTime(edit.start) : ''}
                        onChange={(e) =>
                          setEdit({
                            ...edit,
                            start: e.target.value ? Date.parse(e.target.value + ':00+01:00') : 0,
                          })
                        }
                      />
                    </label>
                    <p>
                      {edit.type === 'pack'
                        ? 'Passages au départ, puis après 10 et 20 minutes.'
                        : 'Bandeau exclusif pendant 10 minutes. Les neuf cases restent affichées.'}
                    </p>
                  </>
                )}
                <label>
                  Offre visible dans le bandeau
                  <input
                    required
                    maxLength={120}
                    value={edit.offer}
                    onChange={(e) => setEdit({ ...edit, offer: e.target.value })}
                    placeholder="Ex. Simulation gratuite à Alger"
                  />
                </label>
                <label>
                  Lien HTTPS de la marque
                  <input
                    type="url"
                    required={edit.type !== 'spot'}
                    value={edit.url}
                    onChange={(e) => setEdit({ ...edit, url: e.target.value })}
                    placeholder="WhatsApp, Instagram, boutique…"
                  />
                </label>
                <label>
                  Spot vertical ou horizontal
                  <input
                    type="file"
                    accept="video/mp4,video/webm"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                  />
                </label>
                <p>
                  MP4 ou WebM de 15 s et 4 Mo maximum. Sans vidéo, le live anime le visuel et le nom de la
                  marque.
                </p>
                {edit.video && !file && (
                  <>
                    <video
                      className={styles.video}
                      src={'/api/top9/video?file=' + edit.video}
                      controls
                      preload="metadata"
                      playsInline
                    />
                    <button
                      type="button"
                      className={styles.secondary}
                      onClick={() => setEdit({ ...edit, video: '' })}
                    >
                      Dissocier cette vidéo
                    </button>
                  </>
                )}
                <div className={styles.line}>
                  <button disabled={busy}>{existing ? 'Mettre à jour' : 'Enregistrer la campagne'}</button>
                  <button type="button" className={styles.secondary} onClick={() => reset()}>
                    Annuler
                  </button>
                </div>
              </form>
            </section>
            <section>
              <h2>Campagnes enregistrées</h2>
              {!live && (
                <p>Le classement est indisponible. Recharge la page pour sélectionner une annonce.</p>
              )}
              {!config.ads.length && (
                <p>
                  Les marques du live gardent leurs visuels. Associe un spot ou programme le premier bandeau.
                </p>
              )}
              {config.ads.map((a) => (
                <div key={a.id} className={styles.item}>
                  <strong>
                    {a.name} · {kinds[a.type]}
                  </strong>
                  <p>{a.offer}</p>
                  <p>
                    {a.type === 'spot'
                      ? live?.brands.some((b) => b.id === a.id)
                        ? 'Sur le plateau'
                        : 'Hors plateau'
                      : localTime(a.start).replace('T', ' à ') + ' · Alger'}{' '}
                    {a.video ? ' · Vidéo' : ''}
                  </p>
                  <div className={styles.line}>
                    <button
                      disabled={busy}
                      className={styles.secondary}
                      onClick={() => {
                        reset(a)
                        document.querySelector('form')?.scrollIntoView({ block: 'center' })
                      }}
                    >
                      Modifier
                    </button>
                    <button
                      disabled={busy}
                      className={styles.secondary}
                      onClick={() =>
                        remove === a.id
                          ? run(async () => {
                              await save({ ...config, ads: config.ads.filter((b) => a.id !== b.id) })
                              reset()
                            })
                          : setRemove(a.id)
                      }
                    >
                      {remove === a.id ? 'Confirmer le retrait' : 'Retirer'}
                    </button>
                  </div>
                </div>
              ))}
              <h2>Podium de 22 h</h2>
              {result ? (
                <>
                  <p>{day(result.at)} · Résultat officiel à Alger</p>
                  {result.standings
                    .filter((s) => s.place <= 3)
                    .map((s) => (
                      <div key={s.place}>
                        N° {s.place} · {s.name}
                      </div>
                    ))}
                  <div className={styles.line}>
                    <button disabled={busy} onClick={() => run(() => story(result, false))}>
                      Visuel story
                    </button>
                    <button disabled={busy} onClick={() => run(() => story(result, true))}>
                      Vidéo 9 s
                    </button>
                  </div>
                  <p>
                    Export vertical, sans publication automatique. Garde cette page ouverte pendant
                    l’enregistrement.
                  </p>
                </>
              ) : (
                <p>Aucun résultat officiel disponible.</p>
              )}
            </section>
          </div>
          <section>
            <h2>Résultats par marque</h2>
            <div className={styles.line}>
              <label>
                Jour à Alger
                <input
                  type="date"
                  value={date}
                  max={day(Date.now())}
                  onChange={(e) => setDate(e.target.value)}
                />
              </label>
              <button
                disabled={busy || !date}
                onClick={() =>
                  run(async () => {
                    const fresh = await request(api + '?date=' + date)
                    setData(fresh)
                  })
                }
              >
                Actualiser
              </button>
              {data.rows?.length ? (
                <button className={styles.secondary} onClick={() => csv(data.date, data.rows || [])}>
                  Exporter le CSV
                </button>
              ) : null}
            </div>
            <p>
              Bilan du {data.date}. Une case vue correspond à une annonce visible à 50 % pendant au moins une
              seconde, une fois par chargement. Les clics sortants ne garantissent ni contact ni vente.
            </p>
            {!data.stats ? (
              <p role="alert">
                Les mesures sont indisponibles. Vérifie les variables Upstash Redis du déploiement.
              </p>
            ) : !data.rows?.length ? (
              <p>Aucune mesure pour ce jour.</p>
            ) : (
              <div className={styles.scroll}>
                <table>
                  <thead>
                    <tr>
                      <th>Marque</th>
                      {labels.map((l) => (
                        <th key={l}>{l}</th>
                      ))}
                      <th>Bilan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.rows.map((row) => (
                      <tr key={row.name}>
                        <th>{row.name}</th>
                        {events.map((k) => (
                          <td key={k}>{row.counts[k] || 0}</td>
                        ))}
                        <td>
                          <button onClick={() => csv(data.date, [row])}>CSV</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  )
}
