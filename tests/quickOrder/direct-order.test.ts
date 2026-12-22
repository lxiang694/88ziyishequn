import test from 'node:test'
import assert from 'node:assert/strict'
import { parseQuickOrder } from '../../lib/quickOrder/parse'
import { resolveParsedItem, packSize } from '../../lib/quickOrder/packQuantity'
import { buildQuickOrderConfirmation } from '../../lib/quickOrder/confirmation'
import { splitPackages } from '../../lib/shipPackages'
import type { ProductRow } from '../../lib/quickOrder/match'

const product = (id: number, name: string, variants: [string, number][]): ProductRow => ({
  id, product_name: name, is_published: true, cover_image_url: null,
  product_variants: variants.map(([variant_name, sale_price], i) => ({ id: id * 10 + i, variant_name, sale_price, stock_qty: 30, sku_code: null, is_active: true }))
})
const catalog = [
  product(1, '維生素D3 ', [['2瓶', 1400], ['1瓶', 750]]),
  product(2, '【小莊代購】維生素D3', [['1瓶（180顆）', 890], ['3瓶', 2550]]),
  product(3, '維生素D3＋K2複合營養膠囊', [['一瓶', 300]]),
]
const norm = (s: string) => s.trim().toLowerCase().normalize('NFKC')
function resolve(text: string, rows = catalog) {
  const [item] = parseQuickOrder('收件人：測試員\n手機：0900000000\n門市：石碇\n商品：'+text, true).items
  return resolveParsedItem(item, norm(item.raw), [], rows, norm)
}

test('D3 一瓶優先選正式品名的單瓶裝，兩瓶裝不會誤選', () => {
  const row = resolve('D3一瓶')
  assert.equal(row.selected?.product_id, 1)
  assert.equal(row.selected?.variant_name, '1瓶')
  assert.equal(row.selected?.unit_price, 750)
  assert.equal(row.quantity, 1)
  assert.equal(row.raw, 'D3 1瓶')
})
test('D3 兩瓶為兩瓶裝一組，四瓶為兩瓶裝兩組', () => {
  const two = resolve('D3兩瓶')
  assert.equal(two.selected?.variant_name, '2瓶')
  assert.equal(two.quantity, 1)
  const four = resolve('D3 4瓶')
  assert.equal(four.selected?.variant_name, '2瓶')
  assert.equal(four.quantity, 2)
  const three = resolve('D3三瓶')
  assert.equal(three.selected?.variant_name, '1瓶')
  assert.equal(three.quantity, 3)
})
test('找不到符合指定瓶數的規格時，留給人工選取', () => {
  const row = resolve('D3一瓶', [product(1, '維生素D3', [['2瓶',1400]]), catalog[1]])
  assert.equal(row.selected, null)
  assert.equal(row.requested_count, 1)
  assert.equal(packSize('2瓶+1盒'),null)
  assert.deepEqual(packSize('1瓶（180顆）'),{count:1, unit:'瓶'})
})
const items = [
  { variant_id: 10, product_name: '維生素D3', variant_name: '2瓶', quantity: 2, subtotal: 2800 },
  { variant_id: 20, product_name: '測試枕頭', variant_name: 'M 常規款', quantity: 1, subtotal: 1550 },
]
const input = {
  customerName: '測試員', items, total: 4350,
  store: { store_name: '石錠', store_code: '211594', address: '新北市石碇區碇坪路' },
  packages: null,
  siteUrl: 'https://www.88ziyishequn.com',
}
test('LINE 確認單顯示每個規格、組數、實際瓶數、小計與門市資料', () => {
  const message = buildQuickOrderConfirmation(input)
  assert.match(message,/1\. 維生素D3\n　2瓶 × 2 組\n　共 4 瓶｜小計 NT\$2,800/)
  assert.match(message,/2\. 測試枕頭\n　M 常規款 × 1 組\n　小計 NT\$1,550/)
  assert.match(message,/應付總額 NT\$4,350/)
  assert.match(message,/7-11 石錠門市\n店號 211594\n新北市石碇區碇坪路/)
  assert.match(message,/如需修改，請直接回覆我/)
})
test('現貨預購分包的取貨付款金額與合計皆保留', () => {
  const packages = splitPackages(items, {10:{group:1,kind:'現貨'},20:{group:2,kind:'預購'}})
  const message = buildQuickOrderConfirmation({...input, packages})
  assert.match(message,/本包取貨付款 NT\$2,800/)
  assert.match(message,/本包取貨付款 NT\$1,550/)
  assert.match(message,/應付總額 NT\$4,350（2 包合計）/)
  assert.match(message,/分開付款/)
})
