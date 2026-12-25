import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cardOffer } from '../lib/productPricing.ts'

const variant = (variant_name: string, sale_price: number, stock_qty = 10, is_active = true) => ({ variant_name, sale_price, stock_qty, is_active })
const p = (...product_variants: ReturnType<typeof variant>[]) => ({ product_variants })

test('免費贈送有庫存、付費寄送已售完，不顯示售完的價錢', () => {
  assert.deepEqual(cardOffer(p(variant('10ml(贈送1瓶)', 0), variant('單買一瓶（需付運費）', 60, 0))), { minPrice: null, giftOnly: true, giftAvailable: true, needsDetails: true, varies: false })
})
test('零元但未明確命名為贈品，須查看詳情而非宣稱免費', () => {
  assert.deepEqual(cardOffer(p(variant('待定價格', 0))), { minPrice: null, giftOnly: false, giftAvailable: false, needsDetails: true, varies: false })
})
test('售完低價規格不報價、可買規格才決定起價', () => {
  assert.deepEqual(cardOffer(p(variant('單瓶', 500, 0), variant('雙瓶', 900), variant('三瓶', 1200, 10, false))), { minPrice: 900, giftOnly: false, giftAvailable: false, needsDetails: false, varies: false })
})
test('免費與正常價混合須看領取條件', () => {
  assert.deepEqual(cardOffer(p(variant('贈品', 0), variant('一瓶', 60))), { minPrice: 60, giftOnly: false, giftAvailable: true, needsDetails: true, varies: false })
})
