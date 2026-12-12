'use client'

import type { ReactNode } from 'react'

export default function PersoLink({ id, className, children }: { id: string; className?: string; children: ReactNode }) {
  return <a href="#commande" className={className} onClick={() => window.dispatchEvent(new CustomEvent('op:perso', { detail: id }))}>{children}</a>
}
