import { test } from 'node:test'
import assert from 'node:assert/strict'
import { detailOffer, isGiftVariant } from '../lib/productPricing.ts'
const v = (sale_price: number, stock_qty: number, variant_name = '一般規格', is_active = true) => ({ sale_price, stock_qty, variant_name, is_active })
const offer = (...product_variants: ReturnType<typeof v>[]) => detailOffer({ product_variants })

test('只顯示有貨、啟用的正價規格', () => {
  const x = offer(v(50,0), v(80,5,'停用',false), v(1350,50), v(1550,50))
  assert.equal(x.minPrice,1350); assert.equal(x.maxPrice,1550)
  assert.equal(x.availableCount,2)
})
test('免費贈品不展示成零元售價；已售完運費規格不混入', () => {
  const x = offer(v(0,35,'免費贈送'),v(60,0))
  assert.equal(x.giftOnly,true); assert.equal(x.minPrice,null)
  assert.equal(isGiftVariant(v(0,1,'一般商品')),false)
  assert.equal(isGiftVariant(v(0,1,'免費贈送')),true)
})
test('缺貨和一般零元不標成免費贈送', () => {
  assert.equal(offer(v(500,0)).availableCount,0)
  assert.equal(offer(v(0,1)).giftOnly,false)
  assert.equal(offer(v(0,1)).minPrice,null)
  assert.equal(offer(v(0,1,'贈品'),v(500,1)).giftAvailable,true)
})
