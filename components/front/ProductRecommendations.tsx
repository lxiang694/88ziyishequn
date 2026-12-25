'use client'

/**
 * 商品頁底部「你可能也會喜歡」—— 6 件推薦商品，可以直接加入購物車。
 *
 * 推哪 6 件由伺服器算好（lib/productRecommend.ts）：常一起買 > 同類 > 熱銷。
 *
 * 卡片刻意比首頁的 ProductCard 小：這裡是「順手再帶一件」，不是逛賣場，
 * 手機兩欄、桌機三欄，一屏看得到大半。按鈕在價格下面一整條，
 * 不跟價格擠同一列（窄螢幕會把「NT$580 起」截掉，見 ProductCard 的說明）。
 *
 * 多規格的商品不幫客人預選規格，跳出規格面板讓客人自己選 ——
 * 跟商品頁本身的規則一致，避免買錯規格。
 */
import { useState } from 'react'
import ProductCard from './ProductCard'
import { useCart } from './CartContext'
import VariantPicker from './VariantPicker'
import { cardOffer, buyableVariants } from '@/lib/productPricing'
import type { RecReason } from '@/lib/productRecommend'

export interface RecProduct {
  id: number
  product_name: string
  slug: string
  cover_image_url: string | null
  product_variants: any[]
}

export type RecItem = {
  product: RecProduct
  reason?: RecReason
  /** 圖片左上角的小標籤（例如「✨ 新品」）；reason 為 together 時預設「常一起買」 */
  badge?: string | null
  /** 品名上方一行綠色小字（例如文章頁的「🎯 含 Omega-3」） */
  note?: string | null
}

/**
 * 商品頁與健康知識文章頁共用。
 * 手機一律兩欄：一屏至少看得到兩件，每件都能直接加入購物車。
 */
export default function ProductRecommendations({ items, heading = '你可能也會喜歡', subtitle, desktopCols = 3, className = 'mt-8' }: {
  items: RecItem[]
  heading?: string
  subtitle?: string
  desktopCols?: 3 | 4
  className?: string
}) {
  const { addItem } = useCart()
  const [picker, setPicker] = useState<RecProduct | null>(null)
  if (items.length === 0) return null

  const add = (p: RecProduct) => {
    const buyable = buyableVariants(p)
    if (buyable.length === 0 || cardOffer(p).needsDetails) return
    if (buyable.length > 1) { setPicker(p); return }
    const v = buyable[0]
    addItem({
      product_id: p.id, product_name: p.product_name, product_slug: p.slug,
      cover_image_url: v.image_url || p.cover_image_url, variant_id: v.id, variant_name: v.variant_name,
      sku_code: v.sku_code, unit_price: v.sale_price, quantity: 1, stock_qty: v.stock_qty,
    })
  }

  const anyTogether = items.some(i => i.reason === 'together')
  const sub = subtitle ?? (anyTogether ? '常一起選購、相關及人氣商品' : '探索更多相關或人氣商品')

  return (
    <section className={className} aria-labelledby="rec-heading">
      <h2 id="rec-heading" className="text-xl font-bold text-[#273A32]">{heading}</h2>
      {sub && <p className="mb-3 mt-0.5 text-sm text-gray-600">{sub}</p>}
      <ul className={`grid grid-cols-2 gap-2.5 sm:gap-3 ${desktopCols === 4 ? 'sm:grid-cols-4' : 'sm:grid-cols-3'} big:grid-cols-1`}>
        {items.map(({ product: p, reason, badge, note }) => {
          const tag = badge ?? (reason === 'together' ? '常一起買' : null)
          return (
            <li key={p.id} className="flex min-w-0 flex-col [&>div]:flex-1">
              <ProductCard product={{ ...p, short_intro: null }} badge={tag} note={note} onAddToCart={add} />
            </li>
          )
        })}
      </ul>

      {picker && (
        <VariantPicker
          product={{ id: picker.id, product_name: picker.product_name, product_slug: picker.slug,
            cover_image_url: picker.cover_image_url, short_intro: null, product_variants: picker.product_variants }}
          preselect={false}
          onClose={() => setPicker(null)}
        />
      )}
    </section>
  )
}
