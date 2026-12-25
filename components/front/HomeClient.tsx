'use client'
import { useState, useCallback, useRef, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useCart } from './CartContext'
import VariantPicker from './VariantPicker'
import HomeHero from './HomeHero'
import { HOME_SECTIONS, productSection } from '@/lib/homeSections'
import { selectHomePopular } from '@/lib/homeTrending'
import type { HealthCategory } from '@/lib/types'
import type { HomeEvent } from '@/lib/homeEvent'
import { bannerLink, type HomeBanner } from '@/lib/homeBanner'
import ProductCard from './ProductCard'
import GroupBuyBanner from './groupBuy/GroupBuyBanner'
import type { CampaignTeaser } from '@/lib/groupBuy/repo'

interface Variant {
  id: number; variant_name: string; sale_price: number
  original_price: number | null; stock_qty: number; sku_code: string | null; is_active: boolean; image_url?: string | null
}
interface Product {
  id: number; product_name: string; slug: string; short_intro: string | null
  cover_image_url: string | null; product_variants: Variant[]
  product_category_relations: { health_categories: HealthCategory }[]
  sales_count?: number; home_section?: string | null; name_segments?: string[]
}

interface Props {
  initialProducts: Product[]
  initialTotal: number
  categories: HealthCategory[]
  /** 目前開放報名的場次；沒有時整個活動區塊不顯示 */
  openEvent?: HomeEvent | null
  /** 後台上傳的首頁橫幅；沒有時顯示原本的四步驟區塊 */
  banner?: HomeBanner | null
  /** 目前的團購檔期（開團中／預告／最近一檔）；沒有時橫幅仍顯示，點進去是「目前沒有開團」 */
  groupBuy?: CampaignTeaser | null
  /** 第一屏「最近大家都在買」的三件（伺服器算好） */
  hero?: { ids: number[]; label: string }
}

const HOT_TAGS = ['維生素C', '魚油', '葉黃素', '益生菌', '鈣', '維他命B群']

export default function HomeClient({ initialProducts, initialTotal, categories, openEvent = null, banner = null, groupBuy = null, hero }: Props) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { addItem } = useCart()
  const [products, setProducts] = useState<Product[]>(initialProducts)
  const [total, setTotal] = useState(initialTotal)
  const [search, setSearch] = useState('')
  const [selectedCat, setSelectedCat] = useState('')
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [pickerProduct, setPickerProduct] = useState<Product | null>(null)
  const productsRef = useRef<HTMLElement>(null)
  const sentinelRef = useRef<HTMLDivElement>(null)

  // 初始只渲染一屏，往下捲再逐批顯示（先吃已載入資料，用盡再向後端要下一頁）
  const INITIAL_VISIBLE = 12
  const REVEAL_BATCH = 8
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE)

  const scrollToProducts = () => {
    productsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const [tags,setTags]=useState(HOT_TAGS)
  const [failed,setFailed]=useState(false)
  const requestId=useRef(0)
  const delay=useRef<ReturnType<typeof setTimeout>|null>(null)
  const composing=useRef(false)
  useEffect(()=>{
    fetch('/api/shop-discovery',{method:'POST'}).then(r=>r.json()).then(d=>{
      if(d.hot?.length)setTags(d.hot)
    }).catch(()=>{})
    return ()=>{if(delay.current)clearTimeout(delay.current)}
  },[])
  const fetchProducts = useCallback(async (p: number, s: string, cat: string, append = false, source="typed") => {
    if(delay.current)clearTimeout(delay.current)
    const id=++requestId.current
    setFailed(false)
    try {
    setLoading(true)
    const params = new URLSearchParams({ page: String(p), limit: '200' })
    if(s)params.set('limit','1000')
    if (cat) params.set('category', cat)
    const res = await fetch('/api/products?' + params,s?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({q:s,source})}:undefined)
    const data = await res.json()
    if(id!==requestId.current)return
    if(!data.success)throw Error()
    if (data.success) {
      setProducts(prev => append ? [...prev, ...data.data] : data.data)
      setTotal(data.total)
    }
    } catch {
      if(id===requestId.current)setFailed(true)
    } finally { if(id===requestId.current)setLoading(false) }
  }, [])

  const handleSearch = (val: string,source='typed',now=false) => {
    if(delay.current)clearTimeout(delay.current)
    requestId.current++
    setFailed(false)
    setLoading(true)
    setSearch(val)
    setSelectedCat('')  // 搜索時自動清除分類，確保全品項搜尋
    setPage(1)
    if(composing.current)return
    const run=()=>fetchProducts(1,val.trim(),'',false,source)
    if(now||!val.trim()||source==='hot')run()
    else delay.current=setTimeout(run,650)
  }

  const handleCat = (slug: string) => {
    const next = selectedCat === slug ? '' : slug
    setSelectedCat(next)
    setSearch('')       // 切換分類時清除搜索詞
    setPage(1)
    fetchProducts(1, '', next)
    setTimeout(scrollToProducts, 100) // 稍等資料載入後滾動
  }

  const loadMore = () => {
    const next = page + 1; setPage(next)
    fetchProducts(next, search, selectedCat, true)
  }

  const isDefaultView = !search && !selectedCat
  // 搜尋 / 分類篩選時用單一網格；預設瀏覽時依「首頁分區」分組（前 N 件預覽 + 查看全部）
  const mainProducts = isDefaultView ? [] : products
  const SECTION_PREVIEW = 8
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({})
  // 本週熱銷：預設顯示 4 件，其餘可展開（不用橫向捲動）
  const HOT_PREVIEW = 4
  const [showAllHot, setShowAllHot] = useState(false)
  // 依 HOME_SECTIONS 順序分組，只保留有商品的分區
  const sectionGroups = isDefaultView
    ? HOME_SECTIONS.map(sec => ({ sec, items: products.filter(p => productSection(p) === sec.key) }))
        .filter(g => g.items.length > 0)
    : []

  const scrollToId = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  // 換搜尋 / 分類時，重置可見數量回一屏
  useEffect(() => { setVisibleCount(INITIAL_VISIBLE) }, [search, selectedCat])

  // 無限捲動：底部哨兵進入視窗時，先顯示更多已載入商品，用盡再抓下一頁
  useEffect(() => {
    const el = sentinelRef.current
    if (!el) return
    const io = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting) return
      if (visibleCount < mainProducts.length) {
        setVisibleCount(v => Math.min(v + REVEAL_BATCH, mainProducts.length))
      } else if (products.length < total && !loading) {
        loadMore()
      }
    }, { rootMargin: '600px' })
    io.observe(el)
    return () => io.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visibleCount, mainProducts.length, products.length, total, loading])

  // 由底部導覽列「分類」深連結（/?cat=slug）進入時，自動篩選並捲到商品區
  useEffect(() => {
    const cat = searchParams.get('cat') || ''
    if (cat && cat !== selectedCat) {
      setSelectedCat(cat)
      setSearch('')
      setPage(1)
      fetchProducts(1, '', cat)
      setTimeout(scrollToProducts, 300)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams])

  const handleAddToCart = (product: Product) => {
    const active = product.product_variants.filter(v => v.is_active && v.stock_qty > 0)
    if (active.length === 0) return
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

  const handleBuyNow = (product: Product) => {
    const active = product.product_variants.filter(v => v.is_active && v.stock_qty > 0)
    if (active.length === 0) return
    if (active.length === 1) {
      addItem({
        product_id: product.id, product_name: product.product_name,
        product_slug: product.slug, cover_image_url: active[0].image_url || product.cover_image_url,
        variant_id: active[0].id, variant_name: active[0].variant_name,
        sku_code: active[0].sku_code, unit_price: active[0].sale_price,
        quantity: 1, stock_qty: active[0].stock_qty,
      })
      router.push('/checkout')
    } else {
      setPickerProduct(product)
    }
  }

  // 合併首屏及熱銷兩列：近期訂單推薦優先、其餘依既有銷量補位，避免重複曝光。
  const hotProducts = selectHomePopular(products, hero?.ids || [])

  // 商品卡的實作在 components/front/ProductCard.tsx，賣場分類頁共用同一份。
  // 抄一份過去的話，價格顯示、售完遮罩、規格數這些規則遲早會各走各的。
  const renderProductCard = (product: Product, rank?: number) => (
    <ProductCard
      key={product.id}
      product={product as any}
      rank={rank}
      onAddToCart={handleAddToCart as any}
    />
  )

  return (
    <div className="min-h-screen bg-[#F7F5EE] text-[#273A32]">

      <HomeHero groupBuy={groupBuy} onShop={() => isDefaultView ? scrollToId(hotProducts.length ? 'sec-hot' : 'home-product-search') : scrollToProducts()} />

      <div className="max-w-5xl mx-auto px-4">

        {/* ─── STICKY SEARCH ─── */}
        <div id="home-product-search" className="sticky top-16 sm:top-20 z-30 -mx-4 px-4 pt-3 bg-[#F7F5EE]/95 backdrop-blur scroll-mt-20">
          <div className="relative">
            <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-[#244E3D] pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="search" maxLength={64} aria-label="搜尋商品"
              onCompositionStart={()=>{composing.current=true;if(delay.current)clearTimeout(delay.current)}}
              onCompositionEnd={e=>{composing.current=false;handleSearch(e.currentTarget.value)}}
              onKeyDown={e=>{if(e.key==='Enter'&&!composing.current){e.preventDefault();handleSearch(e.currentTarget.value,'typed',true);e.currentTarget.blur()}}}
              value={search}
              onChange={e => handleSearch(e.target.value)}
              placeholder="搜尋商品、成分或關鍵字"
              className="w-full pl-12 pr-11 py-3.5 text-base sm:text-lg border border-[#B8C9BA] focus:border-[#244E3D] focus:outline-none focus:ring-2 focus:ring-[#C8D7CA] rounded-xl transition-colors bg-white shadow-sm"
            />
            {search && (
              <button type="button" aria-label="清除搜尋" onClick={() => handleSearch('')}
                className="absolute right-1 top-1/2 -translate-y-1/2 h-11 w-11 text-[#526358] hover:text-[#244E3D] text-2xl leading-none">×</button>
            )}
          </div>
          {search.trim()&&!loading&&!failed&&products.length>0&&<div className="flex gap-2 overflow-x-auto pt-2" aria-label="商品建議">{products.slice(0,4).map(p=><Link key={p.id} href={'/products/'+p.slug} className="shrink-0 truncate max-w-[75%] text-green-800 underline">{p.product_name}</Link>)}</div>}
          {/* 熱門搜尋詞：右側漸層提示還有更多可左右滑動 */}
          <div className="relative">
            <div className="flex items-center gap-2 mt-2 pb-3 overflow-x-auto no-scrollbar">
              <span className="t-meta flex-shrink-0 font-semibold">{tags===HOT_TAGS?'推薦':'熱門'}</span>
              {tags.map(t => (
                <button key={t} onClick={() => handleSearch(t,'hot')}
                  className={`chip ${search === t ? 'bg-[#244E3D] text-white font-bold' : 'bg-white text-[#405B4C] border border-[#D3DED1] hover:text-[#244E3D] hover:border-[#8DAA94]'}`}>
                  {t}
                </button>
              ))}
            </div>
            <div className="pointer-events-none absolute right-0 top-0 bottom-3 w-10 bg-gradient-to-l from-[#F7F5EE] to-transparent" aria-hidden />
          </div>
          <div className="-mx-4 border-b border-gray-100" />
        </div>

        {/* 原本這裡有「選購館別」與「商品分類」兩塊格狀入口，已移除。
            館別的商品本來就一路往下捲就看得到，分類則整個搬到 /shop —— 那裡
            左邊一條固定的分類欄比首頁上一格一格的圖磚好用。首頁留給第一次
            來的人看故事與熱銷，想直接找東西的人走底部的「商品分類」。 */}

        {!search && !selectedCat && (
        <>
        {/* ─── 人氣商品 ─── */}
        {hotProducts.length > 0 && (
          <section id="sec-hot" className="pt-3 scroll-mt-48">
            <div className="flex items-center justify-between mb-3.5">
              <h2 className="text-xl font-bold text-[#244E3D] sm:text-2xl">人氣商品</h2>
              <Link href="/shop" className="inline-flex min-h-[44px] items-center text-[14px] font-semibold text-[#405B4C] underline underline-offset-4">全部商品 →</Link>
            </div>
            {/* 格狀呈現：不需左右滑動，避免使用者發現不了後面還有商品 */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {(showAllHot ? hotProducts : hotProducts.slice(0, HOT_PREVIEW)).map(p => renderProductCard(p))}
            </div>
            {hotProducts.length > HOT_PREVIEW && (
              <div className="text-center mt-5">
                <button onClick={() => setShowAllHot(s => !s)}
                  className="inline-flex items-center gap-1.5 border border-[#B8C9BA] text-[#244E3D] font-bold px-6 py-2.5 min-h-[48px] rounded-xl hover:bg-[#E6EFE8] transition-colors">
                  {showAllHot ? '收合' : '查看更多人氣商品'}
                  <svg className={`w-4 h-4 transition-transform ${showAllHot ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
              </div>
            )}
          </section>
        )}

        {/* 團購大圖保留，開團時首屏已有快速入口；搜尋與人氣商品優先。 */}
        <GroupBuyBanner campaign={groupBuy} />

        {/*
          ─── 線下活動 ───
          只有真的有開放報名的場次才顯示。原本這塊是無條件的，沒活動時
          也掛著「開放報名」加閃爍紅點，點進去是空的。
          標題直接用那場活動的真實標題，不寫死。
        */}
        {openEvent && (
          <section className="py-2 mb-2">
            <Link href={`/events/${openEvent.slug}`} className="block group">
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-rose-600 via-pink-600 to-orange-500 p-5 sm:p-6 shadow-md hover:shadow-xl transition-all">
                <div className="absolute -right-6 -top-6 w-28 h-28 bg-white/10 rounded-full" />
                <div className="absolute -right-10 bottom-0 w-20 h-20 bg-white/10 rounded-full" />
                <div className="relative flex items-center gap-4">
                  <div className="flex-shrink-0 w-14 h-14 sm:w-16 sm:h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center text-3xl sm:text-4xl">
                    🎉
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="inline-flex items-center gap-1.5 bg-white/25 backdrop-blur-sm px-2.5 py-0.5 rounded-full text-[13px] font-bold text-white mb-1.5">
                      <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
                      線下活動・開放報名
                    </div>
                    <p className="text-white font-bold text-base sm:text-xl leading-relaxed">
                      🎉 {openEvent.title}
                    </p>
                    {openEvent.event_time && (
                      <p className="text-white text-sm mt-0.5 leading-relaxed">
                        {openEvent.event_time}・立即查看報名 →
                      </p>
                    )}
                  </div>
                  <div className="flex-shrink-0 hidden sm:flex bg-white text-rose-600 font-bold text-sm px-4 py-2.5 rounded-xl group-hover:scale-105 transition-transform">
                    查看場次
                  </div>
                </div>
              </div>
            </Link>
          </section>
        )}

        {/* ─── 首頁橫幅 / 四步驟 ───
            後台上傳了橫幅就顯示橫幅，否則用回原本寫死的四步驟區塊。
            這塊的位置本來就放著「怎麼完成下單」，不該因為橫幅還沒設定
            就變成一片空白。 */}
        <section className="py-6 mb-2">
          {banner ? (
            (() => {
              const href = bannerLink(banner)
              const img = (
                <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-line bg-paper">
                  <Image
                    src={banner.image_url!}
                    alt={banner.alt_text}
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 1024px"
                    // 這張圖在首屏下方就出現，排在 LCP 附近，先載比較好
                    priority
                  />
                </div>
              )
              return href
                ? <Link href={href} className="block transition-opacity hover:opacity-95">{img}</Link>
                : img
            })()
          ) : (
            <div className="bg-white rounded-2xl border border-line p-5">
              <h2 className="text-base font-bold text-gray-700 mb-4 text-center">📋 四步驟完成購物</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { step: '1', icon: '🛍️', text: '選商品' },
                  { step: '2', icon: '📦', text: '選規格' },
                  { step: '3', icon: '✍️', text: '填資料' },
                  { step: '4', icon: '🏪', text: '選 7-11 門市完成下單' },
                ].map(s => (
                  <div key={s.step} className="flex flex-col items-center text-center gap-2">
                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center text-xl">{s.icon}</div>
                    <div className="text-sm font-medium text-gray-600 leading-tight">{s.text}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* ─── 各賣場分區預覽（每類前 N 件 + 查看全部），平衡各分類曝光 ─── */}
        {sectionGroups.map(({ sec, items }) => {
          const expanded = !!expandedSections[sec.key]
          const shown = expanded ? items : items.slice(0, SECTION_PREVIEW)
          return (
            <section key={sec.key} id={'sec-' + sec.key} className="pt-7 scroll-mt-56">
              <div className="flex items-center justify-between mb-3.5">
                <h2 className="text-xl font-bold text-[#244E3D]">{sec.label}</h2>
                <span className="text-[#526358] text-sm font-medium">共 {items.length} 件</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                {shown.map(p => renderProductCard(p))}
              </div>
              {items.length > SECTION_PREVIEW && (
                <div className="text-center mt-5">
                  <button onClick={() => setExpandedSections(s => ({ ...s, [sec.key]: !expanded }))}
                    className="inline-flex items-center gap-1.5 border border-[#B8C9BA] text-[#244E3D] font-bold px-6 py-2.5 rounded-xl hover:bg-[#E6EFE8] transition-colors">
                    {expanded ? '收合' : `查看全部 ${items.length} 件`}
                    <svg className={`w-4 h-4 transition-transform ${expanded ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                </div>
              )}
            </section>
          )
        })}
        </>
        )}

        {/* ─── PRODUCTS（搜尋 / 分類篩選結果）─── */}
        {!isDefaultView && (
        <section ref={productsRef} className="pt-6 pb-12 scroll-mt-32">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-800">
              {search ? '搜尋結果' : selectedCat ? categories.find(c => c.slug === selectedCat)?.name : '88自醫社群團購商品'}
            </h2>
            <span className="text-[#526358] text-sm sm:text-base font-medium">
              {loading ? '搜尋中...' : `共 ${isDefaultView ? mainProducts.length : total} 件`}
            </span>
          </div>

          {failed ? <button type="button" onClick={()=>fetchProducts(1,search,selectedCat)}>載入失敗，點此重試</button> : loading && search ? <p role="status">正在找商品…</p> : !loading && mainProducts.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-5xl mb-4">🔍</div>
              <p className="text-lg text-gray-500 mb-4">{isDefaultView ? '目前沒有商品' : '找不到相關商品，試試簡短的品名，或點右下角聯絡客服'}</p>
              {!isDefaultView && <button onClick={() => { setSearch(''); setSelectedCat(''); fetchProducts(1, '', '') }} className="btn-secondary py-2 px-6 text-base">清除篩選</button>}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                {mainProducts.slice(0, visibleCount).map(p => renderProductCard(p))}

                {/* Loading skeleton */}
                {loading && products.length === 0 && [...Array(8)].map((_, i) => (
                  <div key={i} className="bg-white rounded-2xl overflow-hidden animate-pulse">
                    <div className="aspect-square bg-gray-200" />
                    <div className="p-3 space-y-2">
                      <div className="h-4 bg-gray-200 rounded w-3/4" />
                      <div className="h-3 bg-gray-200 rounded w-1/2" />
                      <div className="h-8 bg-gray-200 rounded" />
                    </div>
                  </div>
                ))}
              </div>

              {/* 無限捲動哨兵 + 載入指示 */}
              {(visibleCount < mainProducts.length || products.length < total) && (
                <div ref={sentinelRef} className="flex justify-center items-center gap-2 py-8 text-gray-600 text-base">
                  <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  載入更多商品...
                </div>
              )}
            </>
          )}
        </section>
        )}
      </div>

      {/* Variant Picker Modal/Drawer */}
      {pickerProduct && (
        <VariantPicker
          // 這裡的欄位叫 slug，VariantPicker 與購物車品項要的是 product_slug。
          // 沒有轉換時，從首頁選規格加入的商品在購物車裡會連到
          // /products/undefined —— 點了就是 404。
          product={{ ...pickerProduct, product_slug: pickerProduct.slug } as any}
          onClose={() => setPickerProduct(null)}
        />
      )}
    </div>
  )
}
