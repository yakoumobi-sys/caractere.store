import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { supabaseAdmin } from '@/lib/supabase'
import { Resend } from 'resend'
import { requireAdmin } from '@/lib/api-auth'
import { applyB2BPricing } from '@/lib/b2b-catalogue'

import { characterisedOrder } from '@/lib/characterised-order'
import { oniDragonOrder } from '@/lib/oni-dragon-order'
import { allowPublicSubmission } from '@/lib/rate-limit'
import { onePieceOrder } from '@/lib/one-piece'

function getResend() {
  return new Resend(process.env.RESEND_API_KEY)
}

function kitOrder(input: Record<string, unknown>) {
  function field(value: unknown, label: string, min: number, max: number) {
    if (typeof value !== 'string') throw new Error('Vérifiez : ' + label)
    const s = value.trim().replace(/\s+/g, ' ')
    if (s.length < min || s.length > max || /[\u0000-\u001f\u007f]/.test(s)) throw new Error('Vérifiez : ' + label)
    return s
  }
  const id = field(input.request_id, 'référence', 36, 36)
  if (!/^[a-f\d]{8}-[a-f\d]{4}-4[a-f\d]{3}-[89ab][a-f\d]{3}-[a-f\d]{12}$/i.test(id)) throw new Error('Référence invalide.')
  const motifs = input.motifs
  if (!Array.isArray(motifs) || motifs.length < 1 || motifs.length > 2 || new Set(motifs).size !== motifs.length || motifs.some(m => m !== 'alphabet' && m !== 'chat')) throw new Error('Choisissez au moins un motif valide.')
  const taille = field(input.taille, 'taille', 1, 4)
  if (!['S','M','L','XL','XXL'].includes(taille)) throw new Error('Taille invalide.')
  const couleur = field(input.couleur, 'couleur', 4, 5)
  if (!['Noir','Blanc'].includes(couleur)) throw new Error('Couleur invalide.')
  const mode = input.mode_livraison
  if (mode !== 'domicile' && mode !== 'bureau') throw new Error('Mode de livraison invalide.')
  const zone = input.zone_livraison ?? 'hors-alger'
  if (zone !== 'alger' && zone !== 'hors-alger') throw new Error('Zone de livraison invalide.')
  const frais = mode === 'domicile' && zone !== 'alger' ? 900 : 400
  const telephone = field(input.telephone, 'téléphone', 9, 24).replace(/[ ().-]/g, '').replace(/^00/, '+').replace(/^0(?=\d{9}$)/, '+213')
  if (!/^\+[1-9]\d{7,14}$/.test(telephone)) throw new Error('Vérifiez le numéro de téléphone.')
  const choix = ['alphabet','chat'].filter(m => motifs.includes(m)).map(m => m === 'alphabet' ? 'Alphabet' : 'Chats').join(' + ')
  return { reference: 'DIY-' + id.toLowerCase(), produit: 'Kit créatif — ' + choix, quantite: 1,
    nom_client: field(input.nom_client, 'nom complet', 1, 161), telephone,
    adresse: field(input.adresse, 'adresse', 4, 250), entreprise: '', email: '',
    couleur, tailles: [taille], technique: 'DTF', position: 'À personnaliser', urgent: false,
    mode_livraison: mode, wilaya: zone === 'alger' ? 'Alger' : null, prix_unitaire: 2500, prix_total: 2500 + frais,
    notes: 'Kit créatif : ' + choix + ' | Taille : ' + taille + ' | Livraison : ' + mode + (zone === 'alger' ? ' à Alger' : '') + ' (' + frais + ' DA).' }
}

export async function POST(req: NextRequest) {
  try {
    if (!req.headers.get('content-type')?.toLowerCase().startsWith('application/json')) {
      return NextResponse.json({ error: 'Format invalide' }, { status: 415 })
    }
    const origin = req.headers.get('origin')
    if (origin && origin !== req.nextUrl.origin && origin !== req.nextUrl.protocol + '//' + req.headers.get('host')) {
      return NextResponse.json({ error: 'Origine invalide' }, { status: 403 })
    }
    if (Number(req.headers.get('content-length')) > 64000) return NextResponse.json({ error: 'Demande trop volumineuse' }, { status: 413 })
    const raw = await req.text()
    if (raw.length > 64000) return NextResponse.json({ error: 'Demande trop volumineuse' }, { status: 413 })
    let input
    try { input = JSON.parse(raw) } catch { return NextResponse.json({ error: 'Demande invalide' }, { status: 400 }) }
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      return NextResponse.json({ error: 'Commande invalide' }, { status: 400 })
    }
    if (!await allowPublicSubmission(req)) return NextResponse.json({ error: 'Trop de demandes. Réessayez plus tard.' }, { status: 429 })
    const characterised = input.catalogue === 'caracterise'
    const kit = input.catalogue === 'kit-creatif'
    const dragon = input.catalogue === 'oni-dragon'
    const onePiece = input.catalogue === 'one-piece'
    let body: Record<string, any>
    try {
      if (onePiece) {
        body = onePieceOrder(input)
      } else if (dragon) {
        body = oniDragonOrder(input)
      } else if (kit) {
        body = kitOrder(input)
      } else if (characterised) {
        body = characterisedOrder(input)
      } else {
        if (typeof input.reference !== 'string' || /^(CC|DIY|ONI|OP)-/i.test(input.reference)) throw new Error('Référence invalide.')
        const allowed = ['catalogue', 'reference', 'produit', 'quantite', 'couleur', 'tailles', 'position', 'technique', 'urgent', 'nom_client', 'entreprise', 'telephone', 'email', 'notes', 'logo_url', 'prix_unitaire', 'prix_total', 'mode_livraison', 'wilaya', 'commune', 'adresse']
        body = applyB2BPricing(Object.fromEntries(allowed.filter(k => k in input).map(k => [k, input[k]])))
      }
    } catch (error) {
      return NextResponse.json({ error: error instanceof Error ? error.message : 'Commande invalide' }, { status: 400 })
    }

    // Associe seulement les achats à une identité authentifiée auprès de Supabase.
    // Les commandes invitées restent possibles sans lien de fidélité.
    let verifiedUserId: string | null = null
    try {
      const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '').trim()
      if (token) {
        const { data } = await supabaseAdmin.auth.getUser(token)
        verifiedUserId = data.user?.id || null
      } else if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
        const auth = createServerClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL,
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
          { cookies: {
            get(name: string) { return req.cookies.get(name)?.value },
            set() {},
            remove() {},
          } }
        )
        const { data } = await auth.auth.getUser()
        verifiedUserId = data.user?.id || null
      }
    } catch { verifiedUserId = null }

    const { data, error } = await supabaseAdmin
      .from('commandes')
      .insert([{ ...body, user_id: verifiedUserId, statut: 'nouveau', paid_confirmed_at: null }])
      .select()
      .single()

    if ((characterised || kit || dragon || onePiece) && error?.code === '23505') {
      const { data: saved } = await supabaseAdmin.from('commandes')
        .select(dragon ? 'nom_client,telephone,wilaya,commune,adresse,produit,quantite,tailles,prix_total' : kit || onePiece ? 'nom_client,entreprise,telephone,adresse,email,produit,quantite,couleur,tailles,mode_livraison,wilaya,prix_total' : 'nom_client,entreprise,telephone,adresse,email,produit,quantite').eq('reference', body.reference).maybeSingle()
      if (saved && Object.entries(saved).every(([key, value]) => JSON.stringify(value) === JSON.stringify(body[key]))) {
        return NextResponse.json({ success: true, reference: body.reference })
      }
      return NextResponse.json({ error: 'Cette référence correspond déjà à une autre demande.' }, { status: 409 })
    }
    if (error) {
      console.error('Order storage failed', error.code)
      return NextResponse.json({ error: 'Enregistrement indisponible. Vos informations restent dans le formulaire.' }, { status: 503 })
    }

    // Fait entrer la commande dans la file de confirmation de l'ERP
    // (Caractère ERP, projet Supabase séparé). Ne doit jamais faire
    // échouer la commande côté client si l'ERP est indisponible.
    if ((!dragon || body.prix_total !== null) && process.env.ERP_WEBHOOK_URL && process.env.SITE_ORDERS_WEBHOOK_SECRET) {
      try {
        const handoff = await fetch(`${process.env.ERP_WEBHOOK_URL}/api/webhooks/site-orders`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-webhook-secret': process.env.SITE_ORDERS_WEBHOOK_SECRET,
          },
          body: JSON.stringify(data),
          ...(dragon ? { signal: AbortSignal.timeout(4500) } : {}),
        })
        if (!handoff.ok) console.error('ERP webhook rejected order', body.reference, handoff.status)
      } catch (webhookError) {
        console.error('ERP webhook unreachable', body.reference)
      }
    }

    if (process.env.RESEND_API_KEY) {
      try {
        const notification = await getResend().emails.send({
          from: 'Caractère <contact@caracteredz.com>',
          to: 'caractere.pro@gmail.com',
          subject: `${dragon && body.prix_total === null ? 'Demande de prix' : 'Nouvelle commande'} ${body.reference} - ${body.produit}`,
          text: [
            'Commande enregistrée dans votre espace administrateur.',
            'Référence : ' + body.reference,
            'Produit : ' + body.produit + ' × ' + body.quantite,
            'Montant : ' + (body.prix_total == null ? 'sur devis' : body.prix_total + ' DA'),
            'Client : ' + body.nom_client, 'Entreprise : ' + (body.entreprise || '—'),
            'Téléphone : ' + body.telephone, 'E-mail : ' + (body.email || '—'),
            'Adresse : ' + (body.adresse || '—'),
            ...(dragon ? ['Localité : ' + body.commune + ', ' + body.wilaya] : []), 'Couleur : ' + (body.couleur || '—'),
            'Tailles : ' + (body.tailles || []).join(', '), 'Emplacement : ' + (body.position || '—'),
            'Technique : ' + (body.technique || '—'), 'Urgent : ' + (body.urgent ? 'Oui' : 'Non'),
            'Prix unitaire : ' + (body.prix_unitaire == null ? 'sur devis' : body.prix_unitaire + ' DA'),
            body.notes || '', 'https://www.caracteredz.com/admin/commandes',
          ].join('\n'),
        })
        if (notification.error) console.error('Admin email failed', notification.error.name)
      } catch (emailError) {
        console.error('Email send error:', emailError)
      }
    }

    if (characterised && process.env.RESEND_API_KEY && body.email) {
      try {
        const confirmation = await getResend().emails.send({
          from: 'Caractère <contact@caracteredz.com>',
          to: body.email,
          subject: 'Votre demande Caractère est enregistrée',
          text: [
            'Bonjour ' + (body.prenom || body.nom_client) + ',',
            'Votre demande est bien enregistrée. Merci pour votre confiance !',
            'Produit : ' + body.produit + ' × ' + body.quantite,
            'Référence : ' + body.reference,
            'Notre équipe vous contactera sur WhatsApp pour préparer votre simulation gratuite avec votre logo.',
            'Vous validez le design et le devis avant toute fabrication.',
            'Envoyez votre logo : https://wa.me/213557440522?text=' + encodeURIComponent('Bonjour Caractère, voici mon logo pour la commande ' + body.reference),
            'À bientôt, l’équipe Caractère',
          ].join('\n'),
        })
        if (confirmation.error) console.error('Customer email failed', confirmation.error.name)
      } catch { console.error('Customer email unavailable') }
    }
    if (onePiece && process.env.RESEND_API_KEY && body.email) {
      try {
        const confirmation = await getResend().emails.send({
          from: 'Caractère <contact@caracteredz.com>',
          to: body.email,
          subject: 'Ta commande Caractère est enregistrée',
          text: [
            'Salut ' + body.prenom + ',',
            'Ta commande est bien enregistrée. Merci !',
            'Produit : ' + body.produit + ' — taille ' + body.tailles[0],
            'Total : ' + body.prix_total + ' DA (livraison comprise)',
            'Livraison à domicile : ' + body.adresse,
            'Référence : ' + body.reference,
            'Notre équipe t’appelle pour confirmer avant l’envoi.',
            'L’équipe Caractère',
          ].join('\n'),
        })
        if (confirmation.error) console.error('Customer email failed', confirmation.error.name)
      } catch { console.error('Customer email unavailable') }
    }
    return NextResponse.json({ success: true, reference: body.reference })
  } catch (err) {
    console.error('Order service unavailable')
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

export async function GET(req: NextRequest) {
  const reference = req.nextUrl.searchParams.get('reference')

  if (reference) {
    const { data, error } = await supabaseAdmin
      .from('commandes')
      .select('reference,statut,produit,quantite,couleur,technique,prix_total')
      .eq('reference', reference)
      .single()

    if (error || !data) {
      return NextResponse.json({ error: 'Commande introuvable' }, { status: 404 })
    }

    // Le suivi public par référence ne révèle ni contacts ni adresses.
    return NextResponse.json(data, { headers: { 'Cache-Control': 'no-store' } })
  }

  // Liste complète : réservée à l'admin
  const denied = await requireAdmin(req)
  if (denied) return denied

  const { data } = await supabaseAdmin
    .from('commandes')
    .select('*')
    .order('created_at', { ascending: false })
  return NextResponse.json(data ?? [])
}
