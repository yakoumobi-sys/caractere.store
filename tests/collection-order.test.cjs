const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const ts = require('typescript')
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, filename)
const { ONI_PRODUCTS, COME_CLOSER_VARIANTS } = require('../lib/oni-dragon.ts')
const { oniDragonOrder } = require('../lib/oni-dragon-order.ts')
const input = {request_id:'15426fb8-e74f-4992-98f3-a090d436d539', nom_client:'Client Test', telephone:'0555123456', taille:'M', wilaya:'Alger', commune:'Aïn Benian', adresse:'Adresse de test', prix_total:1}
test('four pictured hoodie versions, priced and identified by the server', () => {
  const hoodie = ONI_PRODUCTS.find(p => p.id === 'come-closer')
  assert.equal(hoodie.photos.length, 4)
  for (const p of hoodie.photos) assert.ok(fs.existsSync('public'+p.src))
  for (const v of COME_CLOSER_VARIANTS) {
    const row = oniDragonOrder({...input, edition:'come-closer', variant:v.id})
    assert.equal(row.prix_total, 3500)
    assert.equal(row.prix_unitaire, 3500)
    assert.equal(row.couleur, v.color)
    assert.ok(row.produit.includes(v.name))
    assert.match(row.notes, /3500 DA hors livraison/)
  }
})
test('hoodie requires a known version and delivery address', () => {
  for (const variant of [undefined, 'other']) assert.throws(() => oniDragonOrder({...input, edition:'come-closer', variant}), /version du hoodie/)
  assert.throws(() => oniDragonOrder({...input, edition:'come-closer', variant:'vert', adresse:''}), /adresse de livraison/)
})
test('Dragon stays at 7400 DA and Floral stays a quote', () => {
  assert.equal(oniDragonOrder({...input, edition:'dragon-rouge'}).prix_total, 7400)
  assert.equal(oniDragonOrder({...input, edition:'florale-blanche', adresse:''}).prix_total, null)
})
