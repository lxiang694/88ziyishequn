'use client'

import Image from 'next/image'
import Link from 'next/link'
import { formatPrice } from '@/lib/utils'
import { cardOffer, isInStock, buyableVariants, activeVariantCount } from '@/lib/productPricing'
import type { CardProduct } from './ProductCard'

export default function ProductRow({ product, onAddToCart, showListedDate }: {
  product: CardProduct
  onAddToCart: (product: CardProduct) => void
  showListedDate?: boolean
}) {
  const { minPrice, giftOnly, giftAvailable, needsDetails, varies } = cardOffer(product)
  const inStock = isInStock(product)
  const variants = activeVariantCount(product)
  const multi = buyableVariants(product).length > 1
  const meta = [(product.sales_count || 0) >= 5 ? '已售 ' + product.sales_count + ' 件' : '', variants > 1 ? variants + ' 種規格' : ''].filter(Boolean).join('・')
  const href = '/products/' + product.slug
  return (
    <article className="min-w-0 rounded-2xl border border-[#E1E5D9] bg-white p-3 shadow-[0_2px_6px_rgba(39,58,50,0.04)]">
      <div className="flex items-start gap-3 big:flex-col">
        <Link href={href} className="relative block h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[#FBFAF6] sm:h-24 sm:w-24 big:h-36 big:w-full">
          {product.cover_image_url ? <Image src={product.cover_image_url} alt={product.product_name} fill className="object-contain p-1.5" sizes="(max-width: 640px) 80px, 96px" /> : <span className="flex h-full items-center justify-center text-sm text-[#526358]">商品圖片</span>}
          {!inStock && <span className="absolute inset-0 flex items-center justify-center bg-black/50 text-sm font-bold text-white">已售完</span>}
        </Link>
        <div className="min-w-0 flex-1">
          {showListedDate && product.created_at && <p className="mb-1 text-sm text-[#526358]">{new Date(product.created_at).toLocaleDateString('zh-TW', { timeZone: 'Asia/Taipei', month: 'numeric', day: 'numeric' })} 上架</p>}
          <Link href={href}><h3 className="text-[17px] font-bold leading-snug text-[#273A32] [overflow-wrap:anywhere]">{product.product_name}</h3></Link>
          {product.short_intro && <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-[#526358]">{product.short_intro}</p>}
          {meta && <p className="mt-1 text-[13px] text-[#526358]">{meta}</p>}
        </div>
      </div>
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5 border-t border-[#E1E5D9] pt-2.5">
        <div className="min-w-0 text-[#244E3D]">
          {giftOnly ? <p className="text-lg font-bold">免費贈送</p> : minPrice !== null ? <p className="text-xl font-bold tabular-nums [overflow-wrap:anywhere]">{formatPrice(minPrice)}{varies && <span className="ml-1 text-sm font-normal text-[#526358]">起</span>}</p> : <p className="text-sm font-semibold text-[#526358]">價格請見詳情</p>}
          {giftAvailable && !giftOnly && <p className="text-sm text-[#526358]">另有免費贈品規格</p>}
        </div>
        {needsDetails && inStock ? <Link href={href} className="flex min-h-[48px] items-center justify-center rounded-xl border border-[#B8C9BA] px-3 text-[15px] font-bold text-[#244E3D]">{giftAvailable ? '查看領取方式' : '查看詳情'}</Link> : <button type="button" onClick={() => onAddToCart(product)} disabled={!inStock} className="min-h-[44px] rounded-xl bg-[#244E3D] px-3 text-[14px] font-bold text-white hover:bg-[#193B2D] disabled:bg-[#EDF0EC] disabled:text-[#526358]">{!inStock ? '已售完' : multi ? '選規格' : '＋購物車'}</button>}
      </div>
    </article>
  )
}
