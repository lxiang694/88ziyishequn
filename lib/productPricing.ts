/**
 * 商品價格與庫存的判斷 —— 純函式，不碰資料庫。
 *
 * 刻意跟 productQuery.ts 分開：那支會 import supabaseAdmin，任何
 * 引用它的地方都會把資料庫 client 拖進來（測試也跑不動）。這兩個
 * 函式只是對已經查到的資料做計算，不該有那個相依。
 *
 * 這裡算出來的數字會直接進到商品頁的 Product 結構化資料，也就是
 * Google 搜尋結果上可能顯示的價格 —— 算錯就是對外報錯價。
 */

/** 可購買規格中的最低售價；沒有可購買規格時回 null */
export function lowestActivePrice(product: any): number | null {
  const prices = (product?.product_variants || [])
    .filter((v: any) => v.is_active)
    .map((v: any) => v.sale_price)
    // 排除 0 與非數字：0 會變成「NT$0」，null 會讓 Math.min 回傳 NaN
    .filter((p: any) => typeof p === 'number' && p > 0)
  return prices.length ? Math.min(...prices) : null
}

/**
 * 有沒有任何規格還買得到。
 *
 * 停用的規格就算庫存數字還在也買不到，不能算有貨 ——
 * 否則搜尋結果顯示 InStock，點進來卻是售完。
 */
export function isInStock(product: any): boolean {
  return (product?.product_variants || []).some(
    (v: any) => v.is_active && v.stock_qty > 0)
}

/**
 * 可購買的規格有幾種。
 *
 * 用「可購買」而不是「啟用」來判斷要不要跳規格選單：三種規格裡只剩
 * 一種有貨時，按「加入購物車」應該直接加那一種，跳出只有一個選項的
 * 選單只是多一次點擊。
 */
export function buyableVariants(product: any): any[] {
  return (product?.product_variants || []).filter((v: any) => v.is_active && v.stock_qty > 0)
}

/** 啟用中的規格數（顯示「共 N 種規格可選」用，售完的也算） */
export function activeVariantCount(product: any): number {
  return (product?.product_variants || []).filter((v: any) => v.is_active).length
}

/** 卡片的價格只參考還有庫存的規格；不將售完的價錢誤報成可購買價格。 */
export function cardOffer(product: any) {
  const available = buyableVariants(product)
  const zero = available.filter(v => v.sale_price === 0)
  const giftAvailable = zero.some(v => /贈送|贈品|免費/.test(String(v.variant_name || '')))
  const paidPrices = available.map(v => v.sale_price).filter(p => typeof p === 'number' && Number.isFinite(p) && p > 0)
  const minPrice = paidPrices.length ? Math.min(...paidPrices) : null
  const giftOnly = available.length > 0 && zero.length === available.length &&
    zero.every(v => /贈送|贈品|免費/.test(String(v.variant_name || '')))
  return { minPrice, giftOnly, giftAvailable, needsDetails: zero.length > 0 || minPrice === null, varies: new Set(paidPrices).size > 1 }
}

/** Explicitly named gifts only; zero-priced paid variants are not promoted as gifts. */
export function isGiftVariant(v: { sale_price: number; variant_name?: string | null }): boolean {
  return v.sale_price === 0 && /贈送|贈品|免費/.test(v.variant_name || '')
}

/** The detail price follows the same available-stock policy as the homepage. */
export function detailOffer(product: any) {
  const available = buyableVariants(product)
  const paid = available.map(v => v.sale_price).filter(p => typeof p === 'number' && Number.isFinite(p) && p > 0)
  return {
    ...cardOffer(product),
    maxPrice: paid.length ? Math.max(...paid) : null,
    availableCount: available.length,
  }
}
