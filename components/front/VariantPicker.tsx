'use client'
import { useState, useEffect } from 'react'
import Image from 'next/image'
import { useCart } from './CartContext'
import { formatPrice } from '@/lib/utils'
import { isGiftVariant } from '@/lib/productPricing'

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
  // 有任何規格上傳了圖片：上面的圖放大一點，選了哪個規格就換成那張
  const hasVariantImages = activeVariants.some(v => v.image_url)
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
      <div className="relative bottom-skirt bg-white rounded-t-2xl shadow-2xl
                      md:max-w-lg md:w-full md:rounded-2xl animate-slide-up"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>

        {/* Handle bar (mobile) */}
        <div className="flex justify-center pt-3 pb-1 md:hidden">
          <div className="w-10 h-1 bg-gray-300 rounded-full" />
        </div>

        {/* Header */}
        <div className="flex items-start gap-3 px-4 pt-4 pb-4 border-b border-gray-100">
          {headerImage ? (
            <button type="button" onClick={() => setZoom(headerImage)} aria-label="放大看圖片"
              className={`relative flex-shrink-0 overflow-hidden rounded-xl bg-gray-100 ${hasVariantImages ? 'h-24 w-24' : 'h-20 w-20'}`}>
              <Image key={headerImage} src={headerImage} alt={selected?.image_url ? `${product.product_name} ${selected.variant_name}` : product.product_name}
                fill className={hasVariantImages ? 'object-contain' : 'object-cover'} sizes="112px" />
              {hasVariantImages && <span className="absolute bottom-1 right-1 rounded-md bg-black/55 px-1.5 py-0.5 text-[11px] font-bold text-white">🔍 放大</span>}
            </button>
          ) : (
            <div className="flex h-20 w-20 flex-shrink-0 items-center justify-center rounded-xl bg-gray-100 text-3xl">💊</div>
          )}
          <div className="flex-1 min-w-0 break-words">
            <h3 className="font-bold text-gray-900 text-base leading-snug">{product.product_name}</h3>
            {product.short_intro && (
              <p className="text-gray-500 text-sm mt-1 line-clamp-2">{product.short_intro}</p>
            )}
            {selected && (
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-xl font-bold text-[#244E3D]">{isGiftVariant(selected) ? '免費贈送' : formatPrice(selected.sale_price)}</span>
                {selected.original_price && selected.original_price > selected.sale_price && (
                  <span className="text-gray-600 line-through text-base">{formatPrice(selected.original_price)}</span>
                )}
              </div>
            )}
          </div>
          <button
            onClick={onClose}
            className="flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-600 hover:text-gray-800 transition-colors text-2xl"
          >✕</button>
        </div>

        {/* Variants */}
        <div className="px-5 py-4">
          <p className="text-sm font-semibold text-gray-600 mb-3">選擇規格</p>
          <div className="space-y-2 max-h-52 overflow-y-auto">
            {activeVariants.map(v => {
              const outOfStock = v.stock_qty <= 0
              const isSelected = selected?.id === v.id
              return (
                <button
                  key={v.id}
                  onClick={() => { if (!outOfStock) { setSelected(v); setQty(1) } }}
                  disabled={outOfStock}
                  className={`w-full flex items-center justify-between px-4 py-3.5 min-h-[48px] rounded-xl border-2 transition-all text-left
                    ${isSelected
                      ? 'border-[#244E3D] bg-[#E6EFE8]'
                      : outOfStock
                      ? 'border-gray-100 bg-gray-50 cursor-not-allowed opacity-60'
                      : 'border-gray-200 hover:border-green-400 hover:bg-green-50/50'}`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {/* 有上傳圖片的規格才放縮圖，沒上傳的不放 */}
                    {v.image_url && (
                      <span className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-lg border border-gray-200 bg-white">
                        <Image src={v.image_url} alt="" fill className={`object-contain ${outOfStock ? 'opacity-40' : ''}`} sizes="48px" />
                      </span>
                    )}
                    <span className={`font-semibold text-base ${isSelected ? 'text-[#244E3D]' : outOfStock ? 'text-gray-500' : 'text-gray-800'}`}>
                      {v.variant_name}
                      {outOfStock && <span className="ml-2 text-[13px] font-semibold text-red-600">（已售完）</span>}
                    </span>
                  </div>
                  <div className="text-right flex-shrink-0 ml-2">
                    <div className={`font-bold text-base ${isSelected ? 'text-[#244E3D]' : 'text-gray-700'}`}>
                      {isGiftVariant(v) ? '免費贈送' : formatPrice(v.sale_price)}
                    </div>
                    {v.original_price && v.original_price > v.sale_price && (
                      <div className="text-gray-600 line-through text-[13px]">{formatPrice(v.original_price)}</div>
                    )}
                    {!outOfStock && (
                      <div className="text-gray-600 text-[13px] mt-0.5">庫存 {v.stock_qty}</div>
                    )}
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Quantity + Add to cart */}
        <div className="px-5 pb-6 pt-2 border-t border-gray-100">
          {selected && (
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-semibold text-gray-600">購買數量</span>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setQty(q => Math.max(1, q - 1))}
                  className="w-12 h-12 rounded-full border-2 border-gray-300 hover:border-green-500 font-bold text-2xl flex items-center justify-center transition-colors"
                >−</button>
                <span className="w-10 text-center font-bold text-xl">{qty}</span>
                <button
                  onClick={() => setQty(q => Math.min(selected.stock_qty, q + 1))}
                  className="w-12 h-12 rounded-full border-2 border-gray-300 hover:border-green-500 font-bold text-2xl flex items-center justify-center transition-colors"
                >+</button>
              </div>
            </div>
          )}
          <button
            onClick={handleAdd}
            disabled={!selected || selected.stock_qty <= 0}
            className="w-full btn-primary text-xl py-4 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {!selected ? '請先點選上面的規格' : selected.stock_qty <= 0 ? '已售完' : confirmLabel}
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
