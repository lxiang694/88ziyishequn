import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ORDER_SOURCES, isValidSource, parseResolvedItems, QuickOrderInputError, MAX_QTY_PER_ITEM } from '../lib/quickOrder/domain.ts'

test('來源白名單', () => {
  assert.ok(isValidSource('line_dm'))
  assert.equal(isValidSource('LINE'), false)
  assert.equal(isValidSource(''), false)
  assert.ok(ORDER_SOURCES.length > 0)
})

test('品項驗證：正常', () => {
  assert.deepEqual(
    parseResolvedItems([{ product_id: 1, variant_id: 11, quantity: 2 }]),
    [{ product_id: 1, variant_id: 11, quantity: 2 }])
})

test('品項驗證：擋掉重複規格（會扣兩次庫存）', () => {
  assert.throws(() => parseResolvedItems([
    { product_id: 1, variant_id: 11, quantity: 1 },
    { product_id: 1, variant_id: 11, quantity: 1 },
  ]), QuickOrderInputError)
})

test('品項驗證：擋掉沒選規格、數量異常、空陣列', () => {
  assert.throws(() => parseResolvedItems([]), QuickOrderInputError)
  assert.throws(() => parseResolvedItems([{ product_id: 1, quantity: 1 }]), QuickOrderInputError)
  assert.throws(() => parseResolvedItems([{ product_id: 1, variant_id: 11, quantity: 0 }]), QuickOrderInputError)
  assert.throws(() => parseResolvedItems([{ product_id: 1, variant_id: 11, quantity: 1.5 }]), QuickOrderInputError)
  assert.throws(() => parseResolvedItems([{ product_id: 1, variant_id: 11, quantity: -1 }]), QuickOrderInputError)
  assert.throws(() => parseResolvedItems([{ product_id: 1, variant_id: 11, quantity: MAX_QTY_PER_ITEM + 1 }]), /超過單項上限/)
})


test('後台代購可送出 4200 件及五位數上限，仍拒絕超限數量', () => {
  for (const quantity of [1000, 4200, MAX_QTY_PER_ITEM]) {
    const item = { product_id: 1, variant_id: 11, quantity }
    assert.deepEqual(parseResolvedItems([item]), [item])
  }
  assert.equal(MAX_QTY_PER_ITEM, 99_999)
})
