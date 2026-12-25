'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useCart } from './CartContext'
import VariantPicker from './VariantPicker'
import ProductCard, { type CardProduct } from './ProductCard'
import ProductRow from './ProductRow'
import GroupBuyStrip from './groupBuy/GroupBuyStrip'
import { sortShopProducts, SHOP_SORTS, type ShopSort } from '@/lib/shopSort'
import { availableNeeds, featuredProducts, filterNeed } from '@/lib/shopDiscovery'
import { buyableVariants, cardOffer } from '@/lib/productPricing'
import type { CampaignTeaser } from '@/lib/groupBuy/repo'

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
  activeSlug: string
  initialProducts: CardProduct[]
  heading: string
  subheading?: string
}

const PAGE_SIZE = 12
let lastShopSlug: string | null = null
type SearchResult = { term: string; products: CardProduct[]; status: 'loading' | 'ready' | 'error' }

export default function ShopBrowser({ categories, activeSlug, initialProducts, heading, groupBuy }: Props) {
  const { addItem } = useCart()
  const [search, setSearch] = useState('')
  const [composing, setComposing] = useState(false)
  const [result, setResult] = useState<SearchResult | null>(null)
  const [retry, setRetry] = useState(0)
  const [need, setNeed] = useState('')
  const [showNeeds, setShowNeeds] = useState(false)
  const [showCategories, setShowCategories] = useState(false)
  const [featured, setFeatured] = useState(false)
  const [layout, setLayout] = useState<'grid' | 'list'>('grid')
  const [sort, setSort] = useState<ShopSort>(activeSlug === 'new' ? 'new' : 'hot')
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const [pickerProduct, setPickerProduct] = useState<CardProduct | null>(null)
  const sentinelRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const term = search.trim()
  const searching = term.length > 0
  const loading = searching && (composing || !result || result.term !== term || result.status === 'loading')
  const failed = searching && !loading && result?.status === 'error'

  useEffect(() => {
    setSearch('')
    setResult(null)
    setNeed('')
    setShowCategories(false)
    setShowNeeds(false)
    setFeatured(false)
    setVisibleCount(PAGE_SIZE)
    setSort(activeSlug === 'new' ? 'new' : 'hot')
    if (lastShopSlug !== null && lastShopSlug !== activeSlug) window.scrollTo(0, 0)
    lastShopSlug = activeSlug
  }, [activeSlug, initialProducts])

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

  const needs = useMemo(() => availableNeeds(initialProducts), [initialProducts])
  const popular = useMemo(() => featuredProducts(initialProducts), [initialProducts])
  const products = searching
    ? (!loading && !failed && result?.term === term ? result.products : [])
    : featured ? popular : filterNeed(initialProducts, need)
  const effectiveSort = searching ? sort : sort === 'relevance' ? (activeSlug === 'new' ? 'new' : 'hot') : sort
  const sorted = useMemo(() => sortShopProducts(products, effectiveSort), [products, effectiveSort])
  const visible = sorted.slice(0, visibleCount)

  useEffect(() => {
    const node = sentinelRef.current
    if (!node || visibleCount >= sorted.length) return
    const io = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) setVisibleCount(n => Math.min(n + PAGE_SIZE, sorted.length))
    }, { rootMargin: '260px' })
    io.observe(node)
    return () => io.disconnect()
  }, [sorted.length, visibleCount, layout])

  const changeSearch = (value: string) => {
    const wasSearching = search.trim().length > 0
    setSearch(value)
    setNeed('')
    setFeatured(false)
    setShowCategories(false)
    setShowNeeds(false)
    setVisibleCount(PAGE_SIZE)
    if (!value.trim()) {
      setResult(null)
      setSort(activeSlug === 'new' ? 'new' : 'hot')
    } else if (!wasSearching) setSort('relevance')
  }

  const chooseNeed = (slug: string) => {
    setNeed(slug)
    setFeatured(false)
    setShowNeeds(false)
    setSort('hot')
    setVisibleCount(PAGE_SIZE)
  }
  const chooseFeatured = (flag: boolean) => {
    setFeatured(flag)
    setNeed('')
    setSort('hot')
    setVisibleCount(PAGE_SIZE)
  }
  const add = (product: CardProduct) => {
    const active = buyableVariants(product)
    if (active.length === 0 || cardOffer(product).needsDetails) return
    if (active.length > 1) { setPickerProduct(product); return }
    const v = active[0]
    addItem({
      product_id: product.id, product_name: product.product_name, product_slug: product.slug,
      cover_image_url: v.image_url || product.cover_image_url, variant_id: v.id,
      variant_name: v.variant_name, sku_code: v.sku_code, unit_price: v.sale_price,
      quantity: 1, stock_qty: v.stock_qty,
    })
  }

  const navItems = [{ slug: '', name: '全部商品' }, { slug: 'new', name: '新品上市' }, ...categories]
  const activeName = navItems.find(c => c.slug === activeSlug)?.name || heading
  const categoryLink = (slug: string) => slug ? '/shop/' + slug : '/shop'
  const categoryClass = (active: boolean) => 'flex min-h-[44px] items-center justify-center rounded-xl border px-3 py-2 text-center text-[15px] font-semibold leading-snug ' +
    (active ? 'border-[#244E3D] bg-[#244E3D] text-white' : 'border-[#E1E5D9] bg-white text-[#273A32] hover:border-[#8DAA94]')
  const viewTitle = searching ? '搜尋結果' : featured ? '人氣精選' : need ? needs.find(n => n.slug === need)?.name || heading : heading
  const listedDate = activeSlug === 'new' && !searching

  return (
    <div className="min-h-screen bg-[#F7F5EE] pb-8">
      <div className="sticky top-16 z-30 border-b border-[#E1E5D9] bg-[#F7F5EE]/95 backdrop-blur sm:top-20">
        <div className="mx-auto max-w-6xl px-4 py-2.5">
          <div className="relative flex items-center">
            <svg className="pointer-events-none absolute left-4 h-5 w-5 text-[#526358]" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z" />
            </svg>
            <input ref={inputRef} type="text" inputMode="search" maxLength={64} aria-label="搜尋商品" value={search}
              onCompositionStart={() => setComposing(true)}
              onCompositionEnd={e => { setComposing(false); changeSearch(e.currentTarget.value) }}
              onChange={e => changeSearch(e.target.value)}
              placeholder="搜尋商品名稱、成分"
              className="h-12 w-full rounded-xl border border-[#B8C9BA] bg-white pl-11 pr-16 text-base text-[#273A32] focus:border-[#244E3D] focus:outline-none focus:ring-2 focus:ring-[#E6EFE8]" />
            {search && <button type="button" aria-label="清除搜尋" onClick={() => { changeSearch(''); inputRef.current?.focus() }} className="absolute right-2 min-h-[40px] rounded-lg px-2 text-sm font-semibold text-[#244E3D]">清除</button>}
          </div>
        </div>
      </div>

      {!searching && <GroupBuyStrip campaign={groupBuy} />}

      <div className="mx-auto max-w-6xl px-4 pt-4 sm:pt-6">
        {!searching && (
          <div className="mb-4 space-y-3">
            <nav aria-label="商品分類" className="rounded-2xl border border-[#E1E5D9] bg-white p-3 sm:p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-[#273A32]">商品分類</h2>
                <button type="button" aria-expanded={showCategories} aria-controls="shop-categories" onClick={() => setShowCategories(v => !v)} className="flex min-h-[44px] items-center gap-1 rounded-lg bg-[#E6EFE8] px-3 text-[15px] font-semibold text-[#244E3D] sm:hidden">
                  {showCategories ? '收合分類' : '全部分類'} <span aria-hidden>{showCategories ? '⌃' : '⌄'}</span>
                </button>
              </div>
              <p className="mb-2 text-[14px] text-[#526358] sm:hidden">目前：{activeName}</p>
              <div id="shop-categories" className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6 big:grid-cols-1">
                {navItems.map((cat, i) => (
                  <Link key={cat.slug} href={categoryLink(cat.slug)} aria-current={activeSlug === cat.slug ? 'page' : undefined}
                    onClick={() => { changeSearch(''); setShowCategories(false); setNeed(''); setFeatured(false) }}
                    className={categoryClass(activeSlug === cat.slug) + (!showCategories && i > 3 && cat.slug !== activeSlug ? ' hidden sm:flex' : '')}>{cat.name}</Link>
                ))}
              </div>
            </nav>
            {needs.length > 0 && (
              <section className="rounded-2xl border border-[#E1E5D9] bg-white p-3 sm:p-4" aria-label="依日常保養需求">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-1">
                  <h2 className="text-lg font-bold text-[#273A32]">依保養需求找商品</h2>
                  {needs.length > 4 && <button type="button" onClick={() => setShowNeeds(v => !v)} aria-expanded={showNeeds} className="min-h-[40px] px-2 text-[15px] font-semibold text-[#244E3D]">{showNeeds ? '收合' : '更多需求'}</button>}
                </div>
                <div className="flex flex-wrap gap-2">
                  {needs.filter((n, i) => showNeeds || i < 4 || n.slug === need).map(n => (
                    <button key={n.slug} type="button" aria-pressed={need === n.slug} onClick={() => chooseNeed(need === n.slug ? '' : n.slug)} className={'min-h-[44px] rounded-xl border px-3 py-2 text-[15px] font-semibold ' + (need === n.slug ? 'border-[#244E3D] bg-[#E6EFE8] text-[#244E3D]' : 'border-[#E1E5D9] text-[#273A32] hover:bg-[#F7F5EE]')}>{n.name}</button>
                  ))}
                </div>
              </section>
            )}
            {activeSlug === '' && popular.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#D8CCB4] bg-[#F1E6D0] px-3 py-2.5 sm:px-4">
                <div className="min-w-0"><h2 className="text-[17px] font-bold text-[#66481F]">人氣精選</h2><p className="text-[13px] text-[#66481F]">依實際銷量，挑出目前有貨的好物</p></div>
                <button type="button" aria-pressed={featured} onClick={() => chooseFeatured(!featured)} className="min-h-[44px] shrink-0 rounded-xl border border-[#B7A17A] bg-white px-3 text-[15px] font-bold text-[#66481F]">{featured ? '看全部商品' : '看看精選 →'}</button>
              </div>
            )}
          </div>
        )}

        <section aria-label={viewTitle} className="min-w-0 scroll-mt-[136px] sm:scroll-mt-[152px]">
          <header className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <h1 className="text-xl font-bold leading-snug text-[#273A32] [overflow-wrap:anywhere] sm:text-2xl">{viewTitle}</h1>
              <p className="mt-1 text-sm text-[#526358]" aria-live="polite">{loading ? '正在找商品…' : failed ? '搜尋暫時無法完成' : '共 ' + sorted.length + ' 件商品'}{searching && <span className="ml-1 [overflow-wrap:anywhere]">・「{term}」</span>}</p>
            </div>
            {need && !searching && <button type="button" onClick={() => chooseNeed('')} className="min-h-[44px] text-sm font-semibold text-[#244E3D] underline">清除需求</button>}
          </header>
          {!loading && !failed && sorted.length > 0 && (
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <label className="flex min-w-0 items-center gap-2 text-sm font-semibold text-[#526358]">
                <span>排序</span>
                <select value={effectiveSort} onChange={e => { setSort(e.target.value as ShopSort); setVisibleCount(PAGE_SIZE) }} className="min-h-[44px] max-w-full rounded-xl border border-[#E1E5D9] bg-white px-2 text-[15px] font-semibold text-[#273A32]">
                  {searching && <option value="relevance">最符合</option>}
                  {SHOP_SORTS.map(o => <option key={o.key} value={o.key}>{o.label}</option>)}
                </select>
              </label>
              <div role="group" aria-label="商品顯示方式" className="flex shrink-0 rounded-xl border border-[#E1E5D9] bg-white p-0.5">
                <button type="button" aria-pressed={layout === 'grid'} onClick={() => setLayout('grid')} className={'min-h-[40px] rounded-lg px-2.5 text-sm font-semibold ' + (layout === 'grid' ? 'bg-[#E6EFE8] text-[#244E3D]' : 'text-[#526358]')}>圖卡</button>
                <button type="button" aria-pressed={layout === 'list'} onClick={() => setLayout('list')} className={'min-h-[40px] rounded-lg px-2.5 text-sm font-semibold ' + (layout === 'list' ? 'bg-[#E6EFE8] text-[#244E3D]' : 'text-[#526358]')}>清單</button>
              </div>
            </div>
          )}
          {loading ? <div role="status" className="rounded-2xl border border-[#E1E5D9] bg-white p-6 text-center text-[#526358]">正在搜尋商品，請稍候…</div> : failed ? (
            <div role="alert" className="rounded-2xl border border-[#E1E5D9] bg-white p-6 text-center text-[#273A32]">
              <p className="font-semibold">搜尋暫時無法完成，請再試一次。</p>
              <button type="button" onClick={() => setRetry(n => n + 1)} className="mt-3 min-h-[44px] rounded-xl bg-[#244E3D] px-5 text-white">重新搜尋</button>
            </div>
          ) : sorted.length === 0 ? (
            <div className="rounded-2xl border border-[#E1E5D9] bg-white p-6 text-center">
              <p className="text-lg font-bold text-[#273A32]">{searching ? '沒有找到相關商品' : '目前沒有商品'}</p>
              <p className="mt-2 text-sm leading-relaxed text-[#526358]">{searching ? '可以試試較短的名稱，或詢問 LINE 客服。' : '歡迎看看其他分類。'}</p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {searching ? <button onClick={() => changeSearch('')} className="min-h-[44px] rounded-xl border border-[#B8C9BA] px-4 font-semibold text-[#244E3D]">清除搜尋</button> : <Link href="/shop" className="flex min-h-[44px] items-center rounded-xl border border-[#B8C9BA] px-4 font-semibold text-[#244E3D]">看全部商品</Link>}
                <a href="https://line.me/ti/p/yJdrshwviU" target="_blank" rel="noopener noreferrer" className="flex min-h-[44px] items-center rounded-xl bg-[#244E3D] px-4 font-semibold text-white">LINE 客服</a>
              </div>
            </div>
          ) : (
            <>
              <div className={layout === 'grid' ? 'grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 big:grid-cols-1' : 'grid grid-cols-1 gap-3 lg:grid-cols-2 big:grid-cols-1'}>
                {visible.map(p => layout === 'grid' ? <ProductCard key={p.id} product={p} onAddToCart={add} showListedDate={listedDate} /> : <ProductRow key={p.id} product={p} onAddToCart={add} showListedDate={listedDate} />)}
              </div>
              <div ref={sentinelRef} aria-hidden className="h-px" />
              {visibleCount < sorted.length && <button type="button" onClick={() => setVisibleCount(n => n + PAGE_SIZE)} className="mx-auto mt-4 flex min-h-[44px] items-center justify-center rounded-xl border border-[#B8C9BA] bg-white px-5 font-semibold text-[#244E3D]">顯示更多商品</button>}
            </>
          )}
        </section>
        <a href="https://line.me/ti/p/yJdrshwviU" target="_blank" rel="noopener noreferrer" className="mx-auto mt-6 flex min-h-[44px] items-center justify-center rounded-xl border border-[#B8C9BA] bg-white text-[15px] font-semibold text-[#244E3D] sm:max-w-[240px]">需要協助？LINE 客服</a>
      </div>
      {pickerProduct && <VariantPicker product={{ ...pickerProduct, product_slug: pickerProduct.slug } as any} onClose={() => setPickerProduct(null)} />}
    </div>
  )
}
