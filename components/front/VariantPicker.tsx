'use client'
import { useState, useEffect } from 'react'
import Image from 'next/image'
import { useCart } from './CartContext'
import { formatPrice } from '@/lib/utils'
import { isGiftVariant } from '@/lib/productPricing'
import VariantOptions from './VariantOptions'

interface Variant {
  id: number
  variant_name: string
  sale_price: number
  original_price: number | null
  stock_qty: number
  sku_code: string | null
  is_active: boolean
  /** 規格圖片（不同顏色、尺寸）；沒上傳就沒有，照舊顯示商品主圖 */
  image_url?: string | null
}

interface Props {
  product: {
    id: number
    product_name: string
    product_slug: string
    cover_image_url: string | null
    short_intro: string | null
    product_variants: Variant[]
  } | null
  onClose: () => void
  onAdded?: () => void
  /**
   * 商品頁用：不先幫客人選規格（preselect=false），按鈕上寫要做的事（例如「立即購買」），
   * 選好後交給 onConfirm 處理（加入購物車、去結帳，或只是換規格）。
   * 沒給 onConfirm 時維持原本行為：直接加入購物車。
   */
  preselect?: boolean
  confirmLabel?: string
  initialVariantId?: number | null
  initialQuantity?: number
  onConfirm?: (variant: Variant, qty: number) => void
}

export default function VariantPicker({ product, onClose, onAdded, preselect = true, confirmLabel = '加入購物車', initialVariantId, initialQuantity = 1, onConfirm }: Props) {
  const { addItem } = useCart()
  const [selected, setSelected] = useState<Variant | null>(null)
  const [qty, setQty] = useState(1)
  // 點上面的圖片放大看（規格圖片才看得清楚顏色、細節）
  const [zoom, setZoom] = useState<string | null>(null)

  useEffect(() => {
    if (product) {
      const firstAvailable = product.product_variants.find(v => v.is_active && v.stock_qty > 0)
      const initial = product.product_variants.find(v => v.id === initialVariantId && v.is_active && v.stock_qty > 0)
      setSelected(initial || (preselect ? firstAvailable || null : null))
      setQty(initial ? Math.max(1, Math.min(initial.stock_qty, initialQuantity)) : 1)
    }
  }, [product])

  // 開著時鎖住後面的頁面：不然手指在面板上滑，後面的首頁跟著捲，
  // iPhone Safari 網址列一收一放，面板底下就露出一條縫
  useEffect(() => {
    if (!product) return
    const html = document.documentElement, body = document.body
    const prev = [html.style.overflow, body.style.overflow, html.style.overscrollBehavior]
    html.style.overflow = 'hidden'; body.style.overflow = 'hidden'; html.style.overscrollBehavior = 'none'
    return () => { [html.style.overflow, body.style.overflow, html.style.overscrollBehavior] = prev }
  }, [product])

  if (!product) return null

  const activeVariants = product.product_variants.filter(v => v.is_active)
  const headerImage = selected?.image_url || product.cover_image_url

  const handleAdd = () => {
    if (!selected?.is_active || qty < 1 || qty > selected.stock_qty) return
    if (onConfirm) { onConfirm(selected, qty); onClose(); return }
    addItem({
      product_id: product.id,
      product_name: product.product_name,
      product_slug: product.product_slug,
      // 規格有自己的圖片時，購物車顯示那張（分得出買的是哪個顏色）
      cover_image_url: selected.image_url || product.cover_image_url,
      variant_id: selected.id,
      variant_name: selected.variant_name,
      sku_code: selected.sku_code,
      unit_price: selected.sale_price,
      quantity: qty,
      stock_qty: selected.stock_qty,
    })
    onAdded?.()
    onClose()
  }

  return (
    // 外框高度用「目前看得到的畫面高度」(100dvh)，面板貼著外框底部：
    // iPhone Safari 網址列收起、畫面變高時，面板會跟著貼到真正的螢幕底部，不會留縫。
    // 不支援 dvh 的舊瀏覽器忽略這個高度，退回 inset-0。
    <div className="fixed inset-0 z-50 flex flex-col justify-end md:items-center md:justify-center" style={{ height: '100dvh' }}>
      {/* Backdrop：往下多延伸一段，網址列伸縮時底部也是暗的 */}
      <div className="absolute inset-x-0 top-0 -bottom-40 bg-black/50" onClick={onClose} />

      {/* Drawer - slides up from bottom on mobile, centered modal on desktop */}
      <div className="relative bottom-skirt flex max-h-[92dvh] min-h-0 flex-col bg-white rounded-t-2xl shadow-2xl
                      md:max-w-lg md:w-full md:rounded-2xl md:after:hidden animate-slide-up"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>

        {/* Handle bar (mobile) */}
        <div className="flex shrink-0 justify-center pt-2 pb-1 md:hidden">
          <div className="w-10 h-1 bg-gray-300 rounded-full" />
        </div>

        {/* Header */}
        <div className="flex shrink-0 items-start gap-3 px-4 py-2.5 border-b border-[#E1E5D9]">
          {headerImage ? (
            <button type="button" onClick={() => setZoom(headerImage)} aria-label="放大看圖片"
              className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-[#F7F5EE]">
              <Image key={headerImage} src={headerImage} alt={selected?.image_url ? `${product.product_name} ${selected.variant_name}` : product.product_name}
                fill className="object-contain" sizes="64px" />
              <span className="absolute bottom-0 right-0 rounded-tl-md bg-black/60 px-1 py-0.5 text-[11px] font-bold text-white">放大</span>
            </button>
          ) : (
            <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-lg bg-[#F7F5EE] text-sm text-[#526358]">商品</div>
          )}
          <div className="flex-1 min-w-0 break-words">
            <h3 className="font-bold text-gray-900 text-base leading-snug">{product.product_name}</h3>
            {selected && (
              <div className="mt-1 flex flex-wrap items-baseline gap-2">
                <span className="text-lg font-bold text-[#244E3D]">{isGiftVariant(selected) ? '免費贈送' : formatPrice(selected.sale_price)}</span>
                {selected.original_price && selected.original_price > selected.sale_price && (
                  <span className="text-gray-600 line-through text-base">{formatPrice(selected.original_price)}</span>
                )}
              </div>
            )}
          </div>
          <button
            onClick={onClose} aria-label="關閉規格選擇"
            className="flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-600 hover:text-gray-800 transition-colors text-2xl"
          >✕</button>
        </div>

        {/* 規格列獨立捲動，數量與確認按鈕保持可見。 */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-2.5">
          <p className="mb-2 text-[15px] font-bold text-[#244E3D]">選擇規格</p>
          <VariantOptions variants={activeVariants} selectedId={selected?.id} onSelect={v => { if (v.stock_qty > 0) { setSelected(v); setQty(1); setZoom(null) } }} />
        </div>

        {/* Quantity + Add to cart */}
        <div className="shrink-0 border-t border-[#E1E5D9] px-4 pb-3 pt-2.5">
          {selected && (
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-semibold text-gray-600">購買數量 <span className="ml-1 font-normal text-[#526358]">庫存 {selected.stock_qty}</span></span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setQty(q => Math.max(1, q - 1))} disabled={qty <= 1} aria-label="減少數量"
                  className="w-11 h-11 rounded-xl disabled:opacity-40 border-2 border-gray-300 hover:border-green-500 font-bold text-2xl flex items-center justify-center transition-colors"
                >−</button>
                <span className="w-8 text-center font-bold text-lg">{qty}</span>
                <button
                  onClick={() => setQty(q => Math.min(selected.stock_qty, q + 1))} disabled={qty >= selected.stock_qty} aria-label="增加數量"
                  className="w-11 h-11 rounded-xl disabled:opacity-40 border-2 border-gray-300 hover:border-green-500 font-bold text-2xl flex items-center justify-center transition-colors"
                >+</button>
              </div>
            </div>
          )}
          <button
            onClick={handleAdd}
            disabled={!selected || selected.stock_qty <= 0}
            className="w-full min-h-[48px] rounded-xl bg-[#244E3D] px-3 py-2.5 text-[16px] font-bold text-white disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {!selected ? '請先選擇規格' : selected.stock_qty <= 0 ? '已售完' : confirmLabel + '・' + (isGiftVariant(selected) ? '免費贈送' : formatPrice(selected.sale_price * qty))}
          </button>
        </div>
      </div>

      <style>{`
        @keyframes slide-up {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
        .animate-slide-up {
          animation: slide-up 0.25s ease-out;
        }
        @media (min-width: 768px) {
          .animate-slide-up {
            animation: none;
          }
        }
      `}</style>
      {/* 放大看圖：點任何地方關閉 */}
      {zoom && (
        <button type="button" onClick={() => setZoom(null)} aria-label="關閉放大圖片"
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 p-4">
          <span className="relative h-full max-h-[80vh] w-full max-w-lg">
            <Image src={zoom} alt={product.product_name} fill className="object-contain" sizes="100vw" />
          </span>
          <span className="absolute right-4 top-4 flex h-12 w-12 items-center justify-center rounded-full bg-white/90 text-2xl text-gray-800">✕</span>
        </button>
      )}
    </div>
  )
}
