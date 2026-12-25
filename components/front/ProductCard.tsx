'use client'

/** 商品卡與賣場共用價格及庫存判斷；手機保持兩欄、清楚可讀。 */
import Image from 'next/image'
import Link from 'next/link'
import { formatPrice } from '@/lib/utils'
import { cardOffer, isInStock, buyableVariants, activeVariantCount } from '@/lib/productPricing'

export interface CardProduct {
  id: number
  product_name: string
  slug: string
  short_intro: string | null
  cover_image_url: string | null
  product_variants: any[]
  sales_count?: number
  created_at?: string
  shop_categories?: { id: number; name: string; slug: string; emoji: string }[]
  product_category_relations?: { health_categories: any }[]
}

interface Props {
  product: CardProduct
  /** 熱銷名次，只有前三名會顯示角標；不傳就不顯示 */
  rank?: number
  badge?: string | null
  note?: string | null
  showIntro?: boolean
  showListedDate?: boolean
  onAddToCart: (product: CardProduct) => void
}

export default function ProductCard({ product, rank, badge, note, showIntro, showListedDate, onAddToCart }: Props) {
  const { minPrice, giftOnly, giftAvailable, needsDetails, varies } = cardOffer(product)
  const inStock = isInStock(product)
  const isMulti = buyableVariants(product).length > 1
  const variantCount = activeVariantCount(product)
  const sales = product.sales_count || 0

  // 規格數與銷量併成一行（原本各佔一行）。兩個都沒有就整行不出現。
  // 銷量放前面：窄螢幕這行會被截斷，先保住比較能推一把的那個資訊。
  const meta = [
    sales >= 5 ? `已售 ${sales} 件` : '',
    variantCount > 1 ? `${variantCount} 種規格` : '',
  ].filter(Boolean).join('・')

  return (
    <div className="group flex flex-col overflow-hidden min-w-0 rounded-2xl border border-[#E1E5D9] bg-white shadow-[0_2px_6px_rgba(39,58,50,0.04)] transition-shadow duration-200 hover:shadow-md">
      <Link href={`/products/${product.slug}`} className="relative block">
        <div className="relative aspect-square overflow-hidden bg-[#FBFAF6]">
          {product.cover_image_url ? (
            <Image src={product.cover_image_url} alt={product.product_name} fill
              className="object-contain p-2 transition-transform duration-300 motion-safe:group-hover:scale-[1.03]"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-sm text-[#526358]">商品圖片</div>
          )}
          {badge && <span className="absolute left-2 top-2 max-w-[90%] rounded-md bg-[#F1E6D0] px-2 py-1 text-[12px] font-semibold text-[#66481F] [overflow-wrap:anywhere]">{badge}</span>}
          {!badge && rank !== undefined && rank < 3 && (
            <span className="absolute left-2 top-2 rounded-md bg-[#F1E6D0] px-2 py-1 text-[12px] font-semibold text-[#66481F]">
              熱銷 {rank + 1}
            </span>
          )}
          {!inStock && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/50">
              <span className="rounded-full bg-gray-900/80 px-4 py-2 text-base font-bold text-white">已售完</span>
            </div>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-3">
        {note && <p className="mb-1 text-[13px] font-semibold text-[#526358] [overflow-wrap:anywhere]">{note}</p>}
        {showListedDate && product.created_at && <p className="mb-1 text-[13px] font-semibold text-[#526358]">{new Date(product.created_at).toLocaleDateString('zh-TW', { timeZone: 'Asia/Taipei', month: 'numeric', day: 'numeric' })} 上架</p>}
        <Link href={`/products/${product.slug}`}>
          {/* leading-snug 覆寫 t-product-title 的 1.625 行高：字級維持 17px
              不縮，但兩行只佔 47px（原本三行 83px） */}
          <h3 className="min-h-[2.7em] text-[17px] font-bold leading-snug text-[#273A32] line-clamp-2 [overflow-wrap:anywhere] group-hover:text-[#244E3D]">
            {product.product_name}
          </h3>
        </Link>

        {/* 簡介只在桌機顯示。手機本來就藏著，這裡維持原樣，
            不要因為改版把桌機上原有的資訊也拿掉 */}
        {product.short_intro && (
          <p className={`mt-1 text-[13px] leading-relaxed text-[#526358] line-clamp-2 ${showIntro ? '' : 'hidden sm:block'}`}>
            {product.short_intro}
          </p>
        )}

        {/* 價格一行、按鈕一行。
            原本試過把兩者併成同一列（價格左、圓鈕右）來再省 40px，但實際
            量過不行：手機兩欄時卡片只有 166px，扣掉內距與 48px 的按鈕，
            留給價格只剩 86px，連「NT$580 起」都會被截成「NT$5…」。
            報錯價比卡片高一點嚴重得多，所以維持兩行。 */}
        <div className="mt-auto pt-2.5">
          {giftOnly ? (
            <div className="text-[19px] font-bold leading-snug text-[#244E3D]">免費贈送</div>
          ) : minPrice !== null ? (
            <div className="text-[19px] font-bold leading-snug tabular-nums text-[#244E3D] [overflow-wrap:anywhere] sm:text-xl">
              {formatPrice(minPrice)}
              {varies && <span className="ml-0.5 text-[13px] font-normal text-gray-500">起</span>}
            </div>
          ) : (
            <div className="text-[14px] font-semibold text-[#526358]">價格請見詳情</div>
          )}

          {giftAvailable && !giftOnly && <p className="mt-1 text-[13px] text-[#526358]">另有免費贈品規格</p>}
          {needsDetails && inStock ? (
            <Link href={`/products/${product.slug}`} className="mt-2 flex min-h-[48px] items-center justify-center rounded-xl border border-[#B8C9BA] px-2 text-center text-[15px] font-bold text-[#244E3D] hover:bg-[#E6EFE8]">{giftAvailable ? '查看領取方式' : '查看詳情'}</Link>
          ) : (
            <button type="button" onClick={() => onAddToCart(product)} disabled={!inStock}
              className="mt-2 flex w-full min-h-[48px] items-center justify-center rounded-xl bg-[#244E3D] px-2 py-2.5 text-center text-[15px] font-bold text-white transition-colors hover:bg-[#193B2D] active:bg-[#193B2D] disabled:bg-[#EDF0EC] disabled:text-[#526358]">
              {!inStock ? '已售完' : isMulti ? '選擇規格' : '加入購物車'}
            </button>
          )}
        </div>

        {meta && (
          <p className="mt-2 text-[13px] leading-snug text-[#526358] [overflow-wrap:anywhere]">{meta}</p>
        )}
      </div>
    </div>
  )
}
