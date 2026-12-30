const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const ts = require('typescript')
const { NextRequest } = require('next/server')

function load(path, mocks = {}) {
  const { outputText } = ts.transpileModule(fs.readFileSync(path, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  })
  const exports = {}
  vm.runInNewContext(outputText, { exports, require: key => mocks[key] || require(key), process: { env: {} }, console })
  return exports
}

const products = load('lib/caracterise.ts')
const order = load('lib/characterised-order.ts', { './caracterise': products })
const valid = { catalogue: 'caracterise', request_id: 'da29822b-52a6-491a-9c91-2a0000000000', nom: 'Test',
  prenom: 'Amel', entreprise: 'Exemple', adresse: 'Rue exemple, Alger', email: 'qa@example.invalid',
  telephone: '05 55 00 00 00', quantite: 25, produit: 'polo', utm_source: 'facebook', utm_campaign: 'service' }

function route({ unavailable = false, limited = false } = {}) {
  const rows = new Map()
  const table = {
    insert: ([row]) => ({ select: () => ({ single: async () => {
      if (unavailable) return { error: { code: 'unavailable' } }
      if (rows.has(row.reference)) return { error: { code: '23505' } }
      rows.set(row.reference, row)
      return { data: row }
    } }) }),
    select: keys => ({ eq: (_, reference) => ({ maybeSingle: async () => ({
      data: Object.fromEntries(keys.split(',').map(k => [k, rows.get(reference)[k]])),
    }) }) }),
  }
  const { POST } = load('app/api/commandes/route.ts', {
    '@/lib/characterised-order': order,
    '@/lib/b2b-catalogue': load('lib/b2b-catalogue.ts'),
    '@/lib/rate-limit': { allowPublicSubmission: async () => !limited },
    '@/lib/supabase': { supabaseAdmin: { from: () => table } },
    '@/lib/api-auth': {},
    '@/lib/oni-dragon-order': {},
    '@/lib/one-piece': {},
  })
  return { rows, post: body => POST(new NextRequest('https://example.invalid/api/commandes', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  })) }
}

test('each garment records all contact fields, acquisition and a pending price', () => {
  for (const product of products.CARACTERISE_PRODUCTS) {
    const row = order.characterisedOrder({ ...valid, produit: product.id, prix_total: 1, statut: 'termine' })
    assert.equal(row.produit, product.name)
    assert.equal(row.nom_famille, valid.nom)
    assert.equal(row.prenom, valid.prenom)
    assert.equal(row.telephone, '+213555000000')
    for (const k of ['entreprise','email','adresse','quantite']) assert.equal(row[k], valid[k])
    assert.equal(row.acquisition, 'facebook')
    assert.equal(row.campagne, 'service')
    assert.equal(row.prix_total, null)
    assert.equal(row.statut, undefined)
  }
})

test('each required field and product/quantity constraints are enforced by the server', async () => {
  const h = route()
  for (const key of ['nom','prenom','entreprise','produit','quantite','telephone','adresse','email']) {
    assert.equal((await h.post({ ...valid, [key]: '' })).status, 400, key)
  }
  for (const patch of [{ produit:'inconnu' },{ quantite:2.5 },{ quantite:0 },{ email:'erreur' },{ telephone:'123' }]) {
    assert.equal((await h.post({ ...valid, ...patch })).status, 400)
  }
  assert.equal(h.rows.size, 0)
})

test('same request records one order and returns a stable reference on retry', async () => {
  const h = route()
  const first = await h.post(valid)
  const retry = await h.post(valid)
  assert.equal(first.status, 200)
  assert.deepEqual(await retry.json(), await first.json())
  assert.equal((await h.post({ ...valid, quantite: 35 })).status, 409)
  assert.equal(h.rows.size, 1)
})

test('a storage failure or rate limit cannot produce a success receipt', async () => {
  assert.equal((await route({ unavailable:true }).post(valid)).status, 503)
  assert.equal((await route({ limited:true }).post(valid)).status, 429)
})

test('full names are preserved without guessing components and retries compare the name', async () => {
  const h = route()
  const body = { ...valid, nom: undefined, prenom: undefined, nom_complet: 'Amel Ben Ali' }
  const first = await h.post(body)
  assert.equal(first.status, 200)
  assert.equal([...h.rows.values()][0].nom_client, 'Amel Ben Ali')
  assert.equal((await h.post(body)).status, 200)
  assert.equal((await h.post({ ...body, nom_complet: 'Autre Nom' })).status, 409)
})
