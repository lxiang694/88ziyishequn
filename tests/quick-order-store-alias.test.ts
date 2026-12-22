import test from 'node:test'
import assert from 'node:assert/strict'
import { parseQuickOrder } from '../lib/quickOrder/parse'
import { matchStores } from '../lib/quickOrder/match'
import { storeLookupFilter } from '../lib/stores'

const stone = { id: 1, store_name: '石錠', store_code: '211594', county: '新北市', district: '石碇區', address: '新北市石碇區碇坪路一段50之1號50之2號' }

test('門市、電話及姓名順序顛倒，仍能找到正式店名對應的門市', () => {
  const parsed = parseQuickOrder('7-11石碇門市\n0900-000-000\n測試員')
  assert.equal(parsed.store_query, '石碇')
  assert.equal(parsed.phone, '0900000000')
  assert.equal(parsed.customer_name, '測試員')
  assert.ok(storeLookupFilter(parsed.store_query, false).includes('store_code.eq.211594'))
  const [candidate] = matchStores(parsed.store_query, [stone])
  assert.equal(candidate.store_code, '211594')
  assert.ok(candidate.score >= 0.9)
})

test('別名僅指向核對過的門市，且同名門市存在時不能直接判定', () => {
  assert.equal(matchStores('石碇', [{ ...stone, store_code: '999999' }]).length, 0)
  const results = matchStores('石碇', [stone, { ...stone, id: 2, store_name: '石碇', store_code: '999999' }])
  assert.equal(results.length, 2)
  assert.ok(results[0].score - results[1].score < 0.1)
})

test('完整門市名稱、店號、地址皆支援直接搜尋', () => {
  assert.ok(storeLookupFilter('7-11 石碇門市').includes('store_code.eq.211594'))
  assert.ok(storeLookupFilter('石錠').includes('store_name.ilike.%石錠%'))
  assert.ok(storeLookupFilter('２１１５９４').includes('store_code.eq.211594'))
  assert.ok(storeLookupFilter('碇坪路').includes('address.ilike.%碇坪路%'))
  assert.equal(storeLookupFilter('7-11門市'), '')
  assert.equal(storeLookupFilter('%_()'), '')
})
