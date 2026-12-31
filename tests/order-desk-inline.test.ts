import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

test('原頁直接修改姓名、電話、門市和數量，直接建立訂單且避免重複送出', async () => {
  const nodes: Record<string, any> = {}
  const orders: any[] = []
  const navigations: string[] = []
  const store = { id: 15, store_name: '石錠', store_code: '211594', address: '新北市石碇區碇坪路' }
  const ctx = {
    assert, orders, store, navigations,
    document: {
      querySelectorAll: () => [],
      getElementById: (id: string) => nodes[id] ??= {
        dataset: {}, classList: { toggle() {} }, value: '', open: false,
        showModal() { this.open = true }, close() { this.open = false },
        querySelector() { return {} }, focus() {}, scrollIntoView() {}, setAttribute(name: string, value: string) { this[name]=value }
      }
    },
    window: { scrollTo() {}, top: { location: { assign(url: string) { navigations.push(url) } } } }, setTimeout, clearTimeout, structuredClone,
    fetch: async (url: string, opts: any) => {
      let data: any
      if (url.endsWith('/catalog')) data = [{ id: 7, product_name: '測試商品', product_variants: [{ id: 5, variant_name: '4瓶', sale_price: 1350, stock_qty: 2000 }] }]
      else if (url.endsWith('/parse')) data = { customer_name: '測試員', phone: '0900000000', store_query: '石碇', store, items: [{ quantity: 1, raw: '測試商品', selected: { product_id: 7, variant_id: 5 }, confident: true }] }
      else if (url.startsWith('/api/stores?')) data = [store]
      else { orders.push(JSON.parse(opts.body)); data = { order_no: 'TEST', order_id: 4321, confirm_text: '測試成功' } }
      return { ok: true, json: () => ({ success: true, data }) }
    }
  }
  await vm.runInNewContext(readFileSync(new URL('../public/order-desk/app.js', import.meta.url), 'utf8') + `
    ;(async()=>{
      await ready
      $('msg').value='測試員 0900000000 石碇門市 測試商品';await parseMessage()
      assert.equal($('receiver').value,'測試員')
      assert.equal($('tel').value,'0900000000')
      assert.equal(state.store,15)
      assert.match($('lines').innerHTML,/inputmode="numeric"/)
      assert.match($('lines').innerHTML,/oninput="editQuantity/)
      const quantityInput=$('qty-0')
      quantityInput.value='1234';editQuantity(0,quantityInput)
      assert.equal(state.items[0].n,1234)
      assert.equal($('qty-amount-0').textContent,'NT$1,665,900')
      assert.match($('qty-pack-0').innerHTML,/4936 瓶/)
      quantityInput.value='２';editQuantity(0,quantityInput);finishQuantity(0,quantityInput)
      assert.equal(quantityInput.value,'2')
      assert.equal(state.items[0].n,2)
      assert.equal($('qty-amount-0').textContent,'NT$2,700')
      assert.ok($('mobilePrice').innerHTML.includes('2 件</small><b>NT$2,700'))
      quantityInput.value='';editQuantity(0,quantityInput)
      assert.equal(quantityInput['aria-invalid'],'true')
      assert.equal(unresolved(),true)
      submitOrder();assert.equal(orders.length,0)
      quantityInput.value='1.5';editQuantity(0,quantityInput)
      assert.equal(state.items[0].n,2)
      quantityInput.value='2001';editQuantity(0,quantityInput)
      assert.equal(unresolved(),true)
      assert.match($('qty-warning-0').innerHTML,/僅剩 2000 組/)
      submitOrder();assert.equal(orders.length,0)
      closeDialog()
      quantityInput.value='2000';editQuantity(0,quantityInput);finishQuantity(0,quantityInput)
      assert.equal(unresolved(),false)
      assert.equal($('qty-plus-0').disabled,true)
      quantityInput.value='3';editQuantity(0,quantityInput)
      inc(0,-1);assert.equal(state.items[0].n,2)
      assert.ok($('mobilePrice').innerHTML.includes('2 件</small><b>NT$2,700'))
      assert.match($('storeSelected').innerHTML,/石錠.*211594/)
      $('receiver').oninput({target:{value:'修改測試'}})
      $('tel').oninput({target:{value:'0900-111-111'}})
      $('searchStore').value='石碇'
      $('searchStore').oninput({target:$('searchStore')})
      assert.equal(state.store,'') // 改門市立刻取消原本的選定
      submitOrder();assert.match($('err').textContent,/請選擇/);assert.equal(orders.length,0)
      await new Promise(r=>setTimeout(r,300))
      assert.match($('stores').innerHTML,/石錠/)
      pickStore(0)
      assert.equal(state.store,15)
      saveDraft();newOrder();drafts();loadDraft(saved[0].id)
      assert.equal($('receiver').value,'修改測試')
      assert.equal($('tel').value,'0900111111')
      assert.equal(orders.length,0)
      await Promise.all([submitOrder(),submitOrder()])
      assert.match(modal.innerHTML,/訂單已建立/);assert.match(modal.innerHTML,/測試成功/);assert.doesNotMatch(modal.innerHTML,/顧客確認單預覽/)
      assert.equal(orders.length,1)
      assert.equal(orders[0].customer_name,'修改測試')
      assert.equal(orders[0].phone,'0900111111')
      assert.equal(orders[0].store_id,15)
      assert.equal(orders[0].items[0].quantity,2)
      assert.equal($('receiver').value,'');assert.equal($('tel').value,'')
      assert.match(modal.innerHTML,/查看訂單/);assert.doesNotMatch(modal.innerHTML,/下一筆/)
      viewOrder();assert.equal(navigations[0],'/admin/orders/4321')
      assert.equal(orderDetailUrl({order_no:'TEST 123'}),'/admin/orders?search=TEST%20123')
    })()
  `, ctx)
})

