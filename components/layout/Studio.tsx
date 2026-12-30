import Link from 'next/link'
import styles from './Studio.module.css'

const strokes = {
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  left: 'M20 12H4m7 7-7-7 7-7',
  corner: 'M5 19 19 5M6 5h13v13',
  down: 'M12 4v16m7-7-7 7-7-7',
  caret: 'm6 9 6 6 6-6',
  close: 'M5 5l14 14M5 19 19 5',
  menu: 'M2 8h20M2 16h20',
  search: 'M17.5 10.5a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM16 16l5 5',
  user: 'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4.5 21a7.5 7 0 1 1 15 0',
  box: 'm12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10m-4.5-17.5 9 5',
  truck: 'M2 6h12v12H9M2 18h2M14 9h5l3 4v5h-2m-6 0h2M2 10h6M1 14h4m3.5 4.5a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm12 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
  design: 'M15 5l4 4M4 16 17 3q1-1 2 0l2 2q1 1 0 2L8 20l-5 1zM4 16l4 4m5 1h8',
  shirt: 'M9 3q3 5 6 0l7 3-2 5-3-1v11H7V10l-3 1-2-5z',
  check: 'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0ZM8 12l3 3 5-6',
  upload: 'M12 16V3m-5 5 5-5 5 5M4 15v5a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-5',
  plus: 'M4 12h16M12 4v16',
}

export function Icon({ name, size = 20 }: { name: keyof typeof strokes; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d={strokes[name]} /></svg>
}

export function Brand() {
  return <Link className={styles.brand} href="/" aria-label="Caractère — accueil">
    <span aria-hidden="true" /><span aria-hidden="true" />
  </Link>
}
