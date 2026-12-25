'use client'

/**
 * 賣場瀏覽：置頂固定搜尋 ＋ 左側分類欄 ＋ 右側商品列。
 *
 * 版面是常見的購物站分類動線：左邊一條窄欄固定住所有分類，右邊就是
 * 商品，點左邊哪一個右邊就換哪一個。分類永遠在畫面上，不用捲回頂端
 * 才能換 —— 這正是「按分類直接進入商品」該有的感覺。
 *
 * 初始商品由伺服器算好傳進來，第一份 HTML 就有商品內容 —— 分類頁
 * 是要給 Google 收錄的，不能只送一個骨架下去。切分類走 Next 的
 * 路由（每個分類有自己的網址，可以收藏、可以分享），搜尋才打 API。
 */

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useCart } from './CartContext'
import VariantPicker from './VariantPicker'
import ProductRow from './ProductRow'
import GroupBuyStrip from './groupBuy/GroupBuyStrip'
import { sortShopProducts, SHOP_SORTS, type ShopSort } from '@/lib/shopSort'
import type { CampaignTeaser } from '@/lib/groupBuy/repo'
import type { CardProduct } from './ProductCard'
import { buyableVariants, cardOffer } from '@/lib/productPricing'

export interface ShopCategory {
  id: number
  slug: string
  name: string
  emoji: string
  description?: string
}

interface Props {
  groupBuy: CampaignTeaser | null
  categories: ShopCategory[]
  /** 目前選到的分類 slug；空字串代表「全部商品」 */
  activeSlug: string
  initialProducts: CardProduct[]
  heading: string
  subheading?: string
}

const REVEAL_BATCH = 12
/** 上一次顯示的分類（跨頁面保留），用來判斷是「換分類」還是「按上一頁回來」 */
let lastShopSlug: string | null = null

/**
 * 左側分類欄與右側商品標題共用搜尋列下緣的位置。
 *
 *   固定表頭 h-16 / sm:h-20   →  64 / 80
 *   搜尋列 py-3 ＋ 輸入框 h-12 ＋ 下框線  →  12 + 48 + 12 + 1 = 73
 *   合計 137 / 153
 *
 * 搜尋框的高度寫死成 h-12 就是為了讓這個數字站得住；改動表頭高度或
 * 搜尋列的 padding 時，下面這兩個字串要跟著改。
 *
 * 不能用樣板字串把數字拼進 class —— Tailwind 是掃原始碼字面量產生
 * 樣式的，拼出來的 class 不會被產生，畫面上會完全看不出錯，只是沒黏住。
 */
const BELOW_SEARCH = 'top-[137px] sm:top-[153px]'
// 分類欄高度寫在 globals.css 的 .shop-rail：除了上面的表頭＋搜尋列，手機還要扣掉
// 底部導覽列（60px＋iPhone 安全區）。以前沒扣，最後幾個分類一直被底部導覽列蓋住、也捲不上來。

export default function ShopBrowser({
  categories, activeSlug, initialProducts, heading, subheading, groupBuy,
}: Props) {
  const { addItem } = useCart()
  const [search, setSearch] = useState('')
  const [composing, setComposing] = useState(false)
  const [result, setResult] = useState<{ term: string; products: CardProduct[]; status: 'loading' | 'ready' | 'error' } | null>(null)
  const [retry, setRetry] = useState(0)
  const term = search.trim()
  const searching = term.length > 0
  const loading = searching && (composing || !result || result.term !== term || result.status === 'loading')
  const failed = searching && !loading && result?.status === 'error'
  const products = searching ? (!loading && !failed && result?.term === term ? result.products : []) : initialProducts
  const [pickerProduct, setPickerProduct] = useState<CardProduct | null>(null)
  const [visibleCount, setVisibleCount] = useState(REVEAL_BATCH * 2)
  // 排序：新品上市預設照上架時間，其他預設熱銷
  const defaultSort: ShopSort = activeSlug === 'new' ? 'new' : 'hot'
  const [sort, setSort] = useState<ShopSort>(defaultSort)
  const sentinelRef = useRef<HTMLDivElement>(null)
  const railRef = useRef<HTMLElement>(null)
  // 分類欄下面還有沒有看不到的分類：有的話底部顯示「更多分類 ▼」
  const [railMore, setRailMore] = useState(false)
  useEffect(() => {
    const el = railRef.current
    if (!el) return
    const check = () => setRailMore(el.scrollTop + el.clientHeight < el.scrollHeight - 8)
    check()
    el.addEventListener('scroll', check, { passive: true })
    window.addEventListener('resize', check)
    return () => { el.removeEventListener('scroll', check); window.removeEventListener('resize', check) }
  }, [categories.length])

  // 伺服器換頁送來新的商品時，狀態要跟著換掉
  useEffect(() => {
    setResult(null)
    setSearch('')
    setComposing(false)
    setVisibleCount(REVEAL_BATCH * 2)
    setSort(activeSlug === 'new' ? 'new' : 'hot')
  }, [initialProducts, activeSlug])

  // 把目前分類捲進可視範圍 —— 分類多的時候，從頁尾點進來的那一個
  // 可能在欄位下方看不到，使用者會以為自己沒選到
  //
  // 只捲分類欄自己，不用 scrollIntoView —— 它會連整個頁面一起捲，
  // 換分類後頁面停在半中間，第一件商品被固定的標題列蓋住一截。
  useEffect(() => {
    const rail = railRef.current
    const item = rail?.querySelector<HTMLElement>('[data-active="true"]')
    if (rail && item) {
      const top = item.offsetTop, bottom = top + item.offsetHeight
      if (top < rail.scrollTop) rail.scrollTop = top
      else if (bottom > rail.scrollTop + rail.clientHeight) rail.scrollTop = bottom - rail.clientHeight
    }
    // 換到另一個分類：頁面回到最上面，從第一件商品開始看。
    // 同一個分類（例如從商品頁按上一頁回來）不動，保留瀏覽器記住的位置。
    if (lastShopSlug !== null && lastShopSlug !== activeSlug) window.scrollTo(0, 0)
    lastShopSlug = activeSlug
  }, [activeSlug])

  // 與首頁共用商品搜尋和熱門詞資料；門市或個資等不安全的詞由原本的紀錄規則排除。
  // 每次新查詢取消舊請求，避免輸入新關鍵字或清除時被舊結果覆蓋。
  useEffect(() => {
    if (!term || composing) return
    const controller = new AbortController()
    setResult({ term, products: [], status: 'loading' })
    const timer = setTimeout(async () => {
      try {
        const res = await fetch('/api/products?limit=1000', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ q: term, source: 'typed' }), signal: controller.signal,
        })
        const data = await res.json()
        if (!res.ok || !data.success || !Array.isArray(data.data)) throw new Error('搜尋失敗')
        if (!controller.signal.aborted) setResult({ term, products: data.data, status: 'ready' })
      } catch {
        if (!controller.signal.aborted) setResult({ term, products: [], status: 'error' })
      }
    }, 650)
    return () => { clearTimeout(timer); controller.abort() }
  }, [term, composing, retry])

  // 捲到底再多顯示一批（資料已經在手上，不用再打 API）
  useEffect(() => {
    const node = sentinelRef.current
    if (!node) return
    const io = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        setVisibleCount(c => (c >= products.length ? c : c + REVEAL_BATCH))
      }
    }, { rootMargin: '400px' })
    io.observe(node)
    return () => io.disconnect()
  }, [products.length, visibleCount])

  const handleAddToCart = (product: CardProduct) => {
    const active = buyableVariants(product)
    if (active.length === 0 || cardOffer(product).needsDetails) return
    if (active.length === 1) {
      addItem({
        product_id: product.id, product_name: product.product_name,
        product_slug: product.slug, cover_image_url: active[0].image_url || product.cover_image_url,
        variant_id: active[0].id, variant_name: active[0].variant_name,
        sku_code: active[0].sku_code, unit_price: active[0].sale_price,
        quantity: 1, stock_qty: active[0].stock_qty,
      })
    } else {
      setPickerProduct(product)
    }
  }

  const changeSearch = (value: string) => {
    setSearch(value)
    setVisibleCount(REVEAL_BATCH * 2)
    if (!value.trim()) { setResult(null); setSort(defaultSort) }
    else if (!searching) setSort('relevance')
  }
  const clearSearch = () => changeSearch('')
  const sorted = useMemo(() => sortShopProducts(products, sort), [products, sort])
  const visible = sorted.slice(0, visibleCount)

  const railItem = (active: boolean) =>
    `block border-l-4 px-2 py-4 text-center text-sm leading-snug transition-colors ${
      active
        ? 'border-green-600 bg-white font-bold text-green-800'
        : 'border-transparent text-gray-600 hover:bg-white/60'}`

  return (
    <div className="min-h-screen bg-canvas">
      {/* ── 置頂固定搜尋 ──────────────────────────────────── */}
      {/* top-16 / sm:top-20 對齊 SiteHeader 的高度 */}
      <div className="sticky top-16 z-30 border-b border-line bg-white sm:top-20">
        <div className="mx-auto max-w-5xl px-4 py-3">
          <label className="relative block">
            <span className="sr-only">搜尋商品</span>
            <input
              type="search" maxLength={64}
              value={search}
              onCompositionStart={() => setComposing(true)}
              onCompositionEnd={e => { setComposing(false); changeSearch(e.currentTarget.value) }}
              onChange={e => changeSearch(e.target.value)}
              placeholder="搜尋商品名稱或成分關鍵字"
              className="h-12 w-full rounded-full border-2 border-gray-200 pl-11 pr-4 text-base focus:border-green-500 focus:outline-none"
            />
            <svg className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400"
              fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z" />
            </svg>
          </label>
        </div>
      </div>

      {/* 團購：大橫幅換成細長條（開團中才出現），第一屏留給商品 */}
      <GroupBuyStrip campaign={groupBuy} />

      <div className="mx-auto flex max-w-5xl">
        {/* ── 左側分類欄 ─────────────────────────────────── */}
        <nav ref={railRef} aria-label="商品分類"
          className={`shop-rail sticky ${BELOW_SEARCH} w-[88px] flex-shrink-0 overflow-y-auto overscroll-contain bg-sage sm:w-28`}>
          <Link href="/shop" data-active={activeSlug === ''} onClick={clearSearch} aria-current={activeSlug === '' ? 'page' : undefined} className={railItem(activeSlug === '')}>
            全部商品
          </Link>
          <Link href="/shop/new" data-active={activeSlug === 'new'} onClick={clearSearch} aria-current={activeSlug === 'new' ? 'page' : undefined} className={railItem(activeSlug === 'new')}>
            新品上市
            <span className="mt-1 block text-[11px] font-bold leading-none text-red-600">NEW</span>
          </Link>
          {categories.map(cat => (
            <Link key={cat.slug} href={`/shop/${cat.slug}`} data-active={activeSlug === cat.slug} onClick={clearSearch} aria-current={activeSlug === cat.slug ? 'page' : undefined}
              className={railItem(activeSlug === cat.slug)}>
              {cat.name}
            </Link>
          ))}
          {/* 手機的 LINE 客服入口：浮鈕在這幾頁會蓋住商品的購物車按鈕，改放在分類欄最下面。
              下方多留 mb-14：頁面還沒往下捲時，團購細長條把分類欄往下推，底部會被導覽列蓋住一截 */}
          <a href="https://line.me/ti/p/yJdrshwviU" target="_blank" rel="noopener noreferrer"
            className="mx-2 mb-14 mt-3 flex flex-col items-center gap-0.5 rounded-xl bg-[#00B900] px-1 py-2 text-[13px] font-bold text-white md:hidden">
            <span aria-hidden className="text-lg leading-none">💬</span>LINE 客服
          </a>
          {/* 還有分類在下面：淡出＋提示，點一下往下捲 */}
          {railMore && (
            <button type="button" onClick={() => railRef.current?.scrollBy({ top: 240, behavior: 'smooth' })}
              className="sticky bottom-0 block w-full bg-gradient-to-t from-sage via-sage to-sage/0 pb-2 pt-7 text-center text-[13px] font-bold text-green-800">
              <span className="big:hidden">更多分類 ▼</span><span className="hidden whitespace-nowrap big:inline">更多 ▼</span>
            </button>
          )}
        </nav>

        {/* ── 右側商品列 ─────────────────────────────────── */}
        <div className="min-w-0 flex-1 px-3 pb-4 sm:px-4">
          <header className={`sticky ${BELOW_SEARCH} z-10 -mx-3 border-b border-line bg-canvas px-3 py-3 sm:-mx-4 sm:px-4`}>
            <h1 className="flex flex-wrap items-baseline gap-x-2 text-lg font-bold text-gray-800 [overflow-wrap:anywhere] sm:text-xl">
              {searching ? `搜尋「${search.trim()}」` : heading}
              <span className="text-sm font-normal text-gray-500">
                {loading ? '搜尋中…' : failed ? '搜尋失敗' : `共 ${products.length} 件`}
              </span>
            </h1>
            {/* 分類說明只在電腦版顯示（仍在 HTML 裡給搜尋引擎）；手機把位置留給商品 */}
            {!searching && subheading && (
              <p className="mt-1 hidden text-[13px] leading-relaxed text-gray-500 sm:block">{subheading}</p>
            )}
            {/* 排序：台灣購物網站的標配，價格由低到高最常用 */}
            {products.length > 1 && (
              <div role="radiogroup" aria-label="排序" className="-mx-1 mt-2 flex gap-1.5 overflow-x-auto px-1 pb-0.5">
                {(searching ? [{ key: 'relevance' as ShopSort, label: '最符合' }, ...SHOP_SORTS] : SHOP_SORTS).map(o => (
                  <button key={o.key} type="button" role="radio" aria-checked={sort === o.key}
                    onClick={() => { setSort(o.key); setVisibleCount(REVEAL_BATCH * 2); window.scrollTo(0, 0) }}
                    className={`min-h-[36px] flex-1 whitespace-nowrap rounded-full border px-2.5 text-[14px] font-semibold transition-colors sm:flex-none sm:px-4 ${
                      sort === o.key ? 'border-green-700 bg-green-700 text-white' : 'border-gray-300 bg-white text-gray-700'}`}>
                    {o.key === 'price_asc' ? '價格↑' : o.key === 'price_desc' ? '價格↓' : o.label}
                  </button>
                ))}
              </div>
            )}
            {searching && (
              <button onClick={clearSearch} className="mt-1 text-sm font-semibold text-green-700 underline">
                清除搜尋，回到{heading}
              </button>
            )}
          </header>

          {loading ? <p role="status" className="mt-3 rounded-xl border border-line bg-white p-5 text-center text-sm text-[#526358]">正在找商品…</p> : failed ? (
            <div role="alert" className="mt-3 rounded-xl border border-line bg-white p-4 text-center">
              <p className="text-sm text-[#526358]">搜尋暫時無法完成。</p>
              <button type="button" onClick={() => setRetry(n => n + 1)} className="mt-2 min-h-[44px] rounded-xl bg-[#244E3D] px-3 font-semibold text-white">重新搜尋</button>
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-4 sm:p-8 text-center">
              <p className="text-gray-600">
                {searching ? `找不到「${search.trim()}」相關的商品` : activeSlug === 'new' ? '最近還沒有新上架的商品' : '這個分類還沒有上架商品'}
              </p>
              {searching ? (
                <button onClick={clearSearch} className="mt-3 font-semibold text-green-700 underline">
                  清除搜尋
                </button>
              ) : (
                <Link href="/shop" className="mt-3 inline-block font-semibold text-green-700 underline">
                  看全部商品
                </Link>
              )}
            </div>
          ) : (
            <>
              <div className="space-y-3 pt-3">
                {visible.map(p => (
                  <ProductRow key={p.id} product={p} onAddToCart={handleAddToCart} showListedDate={activeSlug === 'new' && !searching} />
                ))}
              </div>
              <div ref={sentinelRef} aria-hidden className="h-px" />
              {visibleCount < products.length && (
                <p className="mt-5 text-center text-sm text-gray-500">往下捲看更多…</p>
              )}
            </>
          )}
        </div>
      </div>

      {pickerProduct && (
        // VariantPicker 要的欄位叫 product_slug，商品資料裡是 slug。
        // 不轉的話加進購物車的品項會缺 slug，購物車那一列就連到
        // /products/undefined。
        <VariantPicker
          product={{ ...pickerProduct, product_slug: pickerProduct.slug } as any}
          onClose={() => setPickerProduct(null)}
        />
      )}
    </div>
  )
}
