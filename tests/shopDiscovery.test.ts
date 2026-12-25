import { test } from 'node:test'
import assert from 'node:assert/strict'
import { availableNeeds, filterNeed, featuredProducts } from '../lib/shopDiscovery.ts'

const relation = (slug: string, name: string) => ({ health_categories: { slug, name } })
const variant = (sale_price: number, stock_qty: number) => ({ is_active: true, sale_price, stock_qty })
const products = [
  { id: 1, sales_count: 10, product_variants: [variant(800, 1)], product_category_relations: [relation('sleep', '睡眠'), relation('sleep', '睡眠')] },
  { id: 2, sales_count: 50, product_variants: [variant(500, 0)], product_category_relations: [relation('sleep', '睡眠'), relation('gut', '腸胃')] },
  { id: 3, sales_count: 20, product_variants: [variant(0, 4)], product_category_relations: [] },
  { id: 4, sales_count: 15, product_variants: [variant(700, 3)], product_category_relations: [relation('gut', '腸胃')] },
]
test('需求僅來自現有商品分類，每商品計數一次', () => {
  assert.deepEqual(availableNeeds(products).map(g => [g.slug, g.count]), [['gut', 2], ['sleep', 2]])
  assert.deepEqual(filterNeed(products, 'sleep').map(p => p.id), [1, 2])
  assert.deepEqual(filterNeed(products, ''), products)
})
test('人氣精選依實際銷量，只顯示有貨且有售價的商品', () => {
  assert.deepEqual(featuredProducts(products).map(p => p.id), [4, 1])
  assert.deepEqual(featuredProducts(products, 1).map(p => p.id), [4])
})
