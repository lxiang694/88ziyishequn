import { test } from 'node:test'
import assert from 'node:assert/strict'
import { validateNutrient, filterNutrients, NUTRIENT_CATEGORIES, NUTRIENT_FUNCTIONS } from '../lib/nutrients.ts'
import { NUTRIENT_SEEDS } from '../lib/nutrientSeeds.ts'

test('initial encyclopedia has valid, unique, fully sourced entries in six categories', () => {
  assert.equal(NUTRIENT_SEEDS.length, 33)
  assert.equal(new Set(NUTRIENT_SEEDS.map(x=>x.slug)).size, 33)
  for (const category of NUTRIENT_CATEGORIES) assert.ok(NUTRIENT_SEEDS.some(n=>n.category===category.id))
  for (const fn of NUTRIENT_FUNCTIONS) assert.ok(NUTRIENT_SEEDS.some(n=>n.functions.includes(fn)))
  for (const n of NUTRIENT_SEEDS) {
    const result = validateNutrient(n)
    assert.ok(result.ok, n.slug + (result.ok ? '' : result.error))
    assert.ok(n.roles.length && n.mechanism.length === 3 && n.deficiency.length && n.food_sources.length)
    assert.equal(n.product_slugs.length, 0)
    for (const slug of n.related_slugs) assert.ok(NUTRIENT_SEEDS.some(x=>x.slug===slug), slug)
  }
})
test('query, category and body function filters intersect; clear and empty states work', () => {
  assert.equal(filterNutrients(NUTRIENT_SEEDS,'','','魚油')[0].slug,'omega-3')
  assert.equal(filterNutrients(NUTRIENT_SEEDS,'','',' vitamin B12 ')[0].slug,'vitamin-b12')
  assert.equal(filterNutrients(NUTRIENT_SEEDS,'minerals','','鎂')[0].slug,'magnesium')
  assert.equal(filterNutrients(NUTRIENT_SEEDS,'vitamins','','鎂').length,0)
  assert.deepEqual(filterNutrients(NUTRIENT_SEEDS,'protein','睡眠與節律','').map(n=>n.slug),['tryptophan'])
  assert.equal(filterNutrients(NUTRIENT_SEEDS,'','','').length,33)
  assert.equal(filterNutrients(NUTRIENT_SEEDS,'','','invalid').length,0)
})
test('rejects invalid categories and functions, unsafe URLs, blank sections, invalid slugs and status', () => {
  const n=NUTRIENT_SEEDS[0]
  for (const patch of [{slug:'../wrong'}, {category:'bad'}, {functions:['bad']}, {functions:[]}, {roles:[]}, {references:[]}, {references:[{label:'x',url:'javascript:alert(1)'}]}, {related_slugs:[n.slug]}, {sort_order:-1}, {is_published:'false'}]){
    assert.equal(validateNutrient({...n,...patch}).ok,false)
  }
  const clean=validateNutrient({...n, unauthorized:'value'})
  assert.ok(clean.ok)
  if(clean.ok) assert.equal('unauthorized' in clean.data,false)
})
