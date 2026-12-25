'use client'

import Image from 'next/image'
import { formatPrice } from '@/lib/utils'
import { isGiftVariant } from '@/lib/productPricing'
import { variantDeals } from '@/lib/variantDeals'

export interface VariantOption {
  id: number
  variant_name: string
  sale_price: number
  original_price: number | null
  stock_qty: number
  is_active: boolean
  image_url?: string | null
}

/** 商品頁與規格面板使用同一套比較方式；不更動價格、庫存或規格順序。 */
export default function VariantOptions<V extends VariantOption>({ variants, selectedId, onSelect }: {
  variants: V[]
  selectedId?: number | null
  onSelect: (variant: V) => void
}) {
  const active = variants.filter(v => v.is_active)
  const deals = variantDeals(active.filter(v => v.stock_qty > 0 && v.sale_price > 0))
  const hasImages = active.some(v => v.image_url)
  return (
    <div role="group" aria-label="商品規格" className="min-w-0 overflow-hidden rounded-xl border border-[#E1E5D9] bg-white">
      {active.map(v => {
        const selected = v.id === selectedId
        const soldOut = v.stock_qty <= 0
        const deal = deals.get(v.id)
        const gift = isGiftVariant(v)
        return (
          <button key={v.id} type="button" onClick={() => onSelect(v)} disabled={soldOut} aria-pressed={selected}
            className={`relative grid min-h-[58px] w-full min-w-0 grid-cols-[18px_minmax(0,1fr)_auto] items-center gap-x-2 border-b border-[#E1E5D9] px-2.5 py-2 text-left last:border-b-0 focus-visible:z-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#244E3D] big:grid-cols-[18px_minmax(0,1fr)] ${selected ? 'bg-[#E6EFE8] shadow-[inset_3px_0_0_#244E3D]' : soldOut ? 'bg-[#F7F8F5] cursor-not-allowed' : 'bg-white hover:bg-[#F7F5EE]'}`}>
            <span aria-hidden className={`flex h-[18px] w-[18px] items-center justify-center rounded-full border ${selected ? 'border-[#244E3D] bg-[#244E3D] text-xs font-bold text-white' : soldOut ? 'border-gray-300 bg-gray-100' : 'border-[#AABCB0] bg-white'}`}>{selected ? '✓' : ''}</span>
            <span className="flex min-w-0 items-center gap-2">
              {hasImages && <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-md">
                {v.image_url && <Image src={v.image_url} alt="" fill sizes="40px" className={`object-contain ${soldOut ? 'opacity-50' : ''}`} />}
              </span>}
              <span className="min-w-0 flex-1">
                <span className={`block text-[16px] font-semibold leading-snug [overflow-wrap:anywhere] ${soldOut ? 'text-[#737B75]' : 'text-[#273A32]'}`}>{v.variant_name}</span>
                {!soldOut && deal && (
                  <span className="mt-0.5 block text-[13px] leading-snug text-[#526358] [overflow-wrap:anywhere]">每{deal.unit} {formatPrice(deal.perUnit)}</span>
                )}
                {!soldOut && !deal && !gift && v.original_price !== null && v.original_price > v.sale_price && <s className="mt-0.5 block text-[13px] text-[#526358]">{formatPrice(v.original_price)}</s>}
              </span>
            </span>
            <span className="min-w-0 max-w-[120px] text-right leading-snug big:col-start-2 big:max-w-none big:text-left">
              <span className={`block text-[18px] font-bold tabular-nums [overflow-wrap:anywhere] ${soldOut ? 'text-[#737B75]' : selected ? 'text-[#244E3D]' : 'text-[#273A32]'}`}>{gift ? '免費贈送' : formatPrice(v.sale_price)}</span>
              {soldOut ? <span className="block text-[13px] font-semibold text-[#9B5149]">已售完</span> : deal && deal.save > 0 ? <span className="block text-[13px] font-semibold text-[#80571F]">省 {formatPrice(deal.save)}</span> : null}
            </span>
          </button>
        )
      })}
    </div>
  )
}
