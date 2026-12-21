import test from 'node:test'
import assert from 'node:assert/strict'
import {parseQuickOrder} from '../../lib/quickOrder/parse.ts'

test('聊天訊息與數量',()=>{
 const d=parseQuickOrder('我是王小明，0912-345-678，7-11 慶平門市，魚油兩瓶、葉黃素+1')
 assert.equal(d.customer_name,'王小明')
 assert.equal(d.phone,'0912345678')
 assert.equal(d.store_query,'慶平')
 assert.deepEqual(d.items,[{raw:'魚油',quantity:2},{raw:'葉黃素',quantity:1}])
})
test('保留規格與門市代號',()=>{
 const d=parseQuickOrder('林小華 +886 912 345 678 711123 護頸枕 M 一顆、Q10+2')
 assert.equal(d.phone,'0912345678')
 assert.equal(d.store_query,'711123')
 assert.deepEqual(d.items,[{raw:'護頸枕 M',quantity:1},{raw:'Q10',quantity:2}])
})
test('品名中的劑量不作數量',()=>{
 const d=parseQuickOrder('姓名：林小華\n手機：0912345678\n門市：慶平\n商品：維生素D3 2瓶、魚油 500mg X3')
 assert.deepEqual(d.items,[{raw:'維生素D3',quantity:2},{raw:'魚油 500mg',quantity:3}])
})
