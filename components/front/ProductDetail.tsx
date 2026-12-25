'use client'
import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCart } from './CartContext'
import { formatPrice } from '@/lib/utils'
import { timingLabels } from '@/lib/productMeta'
import ProductGallery from './ProductGallery'
import VariantPicker from './VariantPicker'
import toast from 'react-hot-toast'
import SocialShareButtons from './SocialShareButtons'
import ProductRecommendations from './ProductRecommendations'
import { PRESALE } from '@/lib/presale/camelliaOil'
import { SITE_URL } from '@/lib/siteUrl'
import type { ScoredArticle } from '@/lib/productArticleMatcher'
import type { RecItem } from './ProductRecommendations'
import { EMPTY_SUMMARY } from '@/lib/reviews'
import ProductReviews, { type InitialReviews } from './ProductReviews'
import SectionTabs, { type TabItem } from './SectionTabs'
import { detailOffer, isGiftVariant } from '@/lib/productPricing'
import ProductDescription from './ProductDescription'
import { legacyToDescription, splitSections } from '@/lib/productSections'
import VariantOptions from './VariantOptions'
import { splitIntroLead, hyphenTokens } from '@/lib/introLead'
import { Stars } from './StarRating'

const NO_REVIEWS: InitialReviews = { ready: false, summary: EMPTY_SUMMARY, reviews: [], hasMore: false }


interface Variant {
  id: number
  variant_name: string
  sale_price: number
  original_price: number | null
  stock_qty: number
  sku_code: string | null
  sort_order: number
  is_active: boolean
  /** 規格圖片（不同顏色、尺寸）；沒上傳就是 null，前台照舊顯示商品主圖 */
  image_url?: string | null
}

interface ProductImage {
  id: number
  image_url: string
  sort_order: number
}

interface Product {
  id: number
  product_name: string
  slug: string
  short_intro: string | null
  suitable_people: string | null
  usage_method: string | null
  ingredients: string | null
  precautions: string | null
  storage_method: string | null
  intake_timing: string | null
  pairing_tips: string | null
  source_notes: string | null
  cover_image_url: string | null
  product_variants: Variant[]
  product_images: ProductImage[]
  product_category_relations: { health_categories: { id: number; name: string; slug: string } }[]
  sales_count?: number
}

export default function ProductDetail({ product, relatedArticles = [], recommended = [], initialReviews = NO_REVIEWS }: {
  product: Product
  /** 由伺服器算好傳進來；沒有夠相關的文章時為空陣列 */
  relatedArticles?: ScoredArticle[]
  /** 「你可能也會喜歡」的 6 件商品，由伺服器算好 */
  recommended?: RecItem[]
  /** 評價摘要與第一頁，由伺服器查好；沒有時當成還沒有評價 */
  initialReviews?: InitialReviews
}) {
  const router = useRouter()
  const { addItem } = useCart()
  const [reviewFormOpen, setReviewFormOpen] = useState(false)
  const reviewCount = initialReviews.ready ? initialReviews.summary.count : 0

  // 商品介紹：後台整篇貼上的 description；舊商品沒有就用原本分開的欄位組成一篇
  const descText = (product as any).description || legacyToDescription(product as any)
  const descSections = splitSections(descText)
  const hasIntro = descSections.length > 0 || timingLabels(product.intake_timing).length > 0
  const hasSpec = descSections.some(x => x.kind === 'spec')
  const hasSelection = descSections.some(x => x.kind === 'selection' && x.body.trim())
  const hasCaution = descSections.some(x => x.kind === 'caution')
  const tabs: TabItem[] = [
    ...(hasIntro ? [{ id: 'intro', label: hasSelection ? '介紹與選品' : '商品介紹' }] : []),
    ...(hasSpec ? [{ id: 'spec', label: '成分規格' }] : []),
    ...(hasCaution ? [{ id: 'caution', label: '注意事項' }] : []),
    { id: 'reviews', label: '評價', badge: reviewCount ? `(${reviewCount})` : undefined },
  ]
  const goReviews = () => {
    const node = document.getElementById('reviews')
    if (node) window.scrollTo({ top: node.getBoundingClientRect().top + window.scrollY - 144, behavior: 'smooth' })
  }

  // 從登入頁回來（網址帶 #write-review）：直接捲到評價區並打開寫評價
  useEffect(() => {
    if (window.location.hash !== '#write-review') return
    history.replaceState(null, '', window.location.pathname)
    setTimeout(() => { goReviews(); setReviewFormOpen(true) }, 300)
  }, [])

  /*
    進到商品頁時主圖頂端被表頭擋住的問題：表頭是固定在上方的，Next.js 換頁時只要
    「新頁面的頂端還在畫面裡」就不會捲回最上面 —— 從一個稍微往下捲了一點（0～130px）的頁面
    點進來，新頁面就停在那個位置，主圖上緣剛好藏在表頭後面。
    只修正這個「捲了一點點」的情況；捲得更深的（例如按返回鍵回到剛才看到一半的位置）不動。
  */
  useEffect(() => {
    if (window.location.hash) return
    const fix = () => { if (window.scrollY > 0 && window.scrollY < 130) window.scrollTo({ top: 0 }) }
    fix()
    const t = setTimeout(fix, 120)   // Next 的換頁捲動在下一個畫格才執行，再確認一次
    return () => clearTimeout(t)
  }, [product.id])

  // 有兩種以上規格時不先幫客人選：以前預設第一個，客人往下看完介紹直接按底部的「立即購買」，
  // 常常買到不是自己要的規格。沒選就按購買 → 跳出規格面板，一定要點選過才會加入。
  const activeVariants = product.product_variants?.filter(v => v.is_active) || []
  const multiVariant = activeVariants.length > 1
  const firstAvailable = product.product_variants?.find(v => v.is_active && v.stock_qty > 0)
  const [selectedVariant, setSelectedVariant] = useState<Variant | null>(
    multiVariant ? null : (firstAvailable || activeVariants[0] || null)
  )
  const [qty, setQty] = useState(1)
  const [zoomImage, setZoomImage] = useState<string | null>(null)
  // 規格面板：cart＝選好後加入購物車、buy＝選好後去結帳、choose＝只是選／換規格
  const [sheet, setSheet] = useState<null | 'cart' | 'buy' | 'choose'>(null)
  const offer = detailOffer(product)
  const priceRange = offer.giftOnly ? '免費贈送' : offer.minPrice != null
    ? offer.minPrice === offer.maxPrice ? formatPrice(offer.minPrice) : `${formatPrice(offer.minPrice)} 起`
    : offer.availableCount ? '價格依規格確認' : '暫無可購買規格'
  const variantPrice = (v: Variant, n = 1) => isGiftVariant(v) ? '免費贈送' : formatPrice(v.sale_price * n)
  const anyInStock = activeVariants.some(v => v.stock_qty > 0)

  // 規格圖片接在相簿後面：客人可以直接滑著看各種顏色、尺寸；選了規格就滑到那一張
  const allImages = [
    ...(product.cover_image_url ? [product.cover_image_url] : []),
    ...(product.product_images?.map(i => i.image_url) || []),
    ...activeVariants.map(v => v.image_url).filter((u): u is string => !!u),
  ]
  const cats = product.product_category_relations?.map(r => r.health_categories).filter(Boolean) || []
  const introLead = splitIntroLead(product.short_intro)
  const inStock = !!selectedVariant?.is_active && selectedVariant.stock_qty > 0
  // 還沒選規格時，只要有任何一種有貨，按鈕就能按（按了會先跳出規格面板）
  const canBuy = selectedVariant ? inStock : anyInStock

  const addVariant = (v: Variant, n: number) => addItem({
    product_id: product.id, product_name: product.product_name,
    // 規格有自己的圖片時，購物車顯示那張（客人才分得出買的是哪個顏色）
    product_slug: product.slug, cover_image_url: v.image_url || product.cover_image_url,
    variant_id: v.id, variant_name: v.variant_name,
    sku_code: v.sku_code, unit_price: v.sale_price,
    quantity: n, stock_qty: v.stock_qty,
  })

  const handleAddToCart = () => {
    if (!selectedVariant) { if (multiVariant) setSheet('cart'); else toast.error('請選擇規格'); return }
    if (!inStock) { toast.error('此規格已售完'); return }
    addVariant(selectedVariant, qty)
  }

  const handleBuyNow = () => {
    if (!selectedVariant) { if (multiVariant) setSheet('buy'); return }
    if (!inStock) return
    addVariant(selectedVariant, qty)
    router.push('/checkout')
  }

  // 規格面板選好後：記住選的規格（頁面上也跟著變），再依按的是哪個按鈕去做
  const confirmSheet = (picked: { id: number }, n: number) => {
    const v = product.product_variants.find(x => x.id === picked.id)
    if (!v?.is_active || v.stock_qty <= 0 || !Number.isInteger(n) || n < 1 || n > v.stock_qty) { toast.error('請重新確認規格及庫存'); return }
    setSelectedVariant(v); setQty(n)
    if (sheet === 'cart') addVariant(v, n)
    if (sheet === 'buy') { addVariant(v, n); router.push('/checkout') }
  }

  return (
    <div className="mx-auto min-w-0 max-w-5xl px-4 pt-4 pb-0 md:py-6">
      {/* Breadcrumb —— 手機上表頭已有「‹」返回鍵、點 Logo 回首頁，不再多佔一行 */}
      <nav className="hidden md:flex items-center gap-2 text-sm text-gray-500 mb-5">
        <Link href="/" className="hover:text-[#244E3D] transition-colors">首頁</Link>
        <span>›</span>
        <span className="text-gray-700 line-clamp-1">{product.product_name}</span>
      </nav>

      <div className="grid min-w-0 grid-cols-1 gap-5 md:grid-cols-2 md:gap-8 mb-7">
        {/* Images —— 正方形。商品圖幾乎都是正方形的宣傳圖，容器改成 4:3 時左右會多出
            兩條白邊，看起來很空。購買按鈕已經固定在畫面底部，不必再壓縮圖片高度。
            object-contain：少數非正方形的圖完整顯示，不裁掉圖上的文字。 */}
        <ProductGallery images={allImages} alt={product.product_name} focus={selectedVariant ? selectedVariant.image_url || allImages[0] || null : null} />

        {/* Product info —— 先給買東西需要的：名稱、價格、規格、數量、按鈕；
            介紹與分類標籤放在按鈕後面 */}
        <div className="flex min-w-0 flex-col">
          {cats.length > 0 && <div className="mb-2 flex flex-wrap gap-1.5">{cats.map(cat => <span key={cat.id} className="rounded-full bg-[#E6EFE8] px-2.5 py-1 text-[12px] font-semibold text-[#244E3D]">{cat.name}</span>)}</div>}
          <h1 className="mb-2 break-words text-[23px] font-bold leading-snug text-[#244E3D] sm:text-3xl">{product.product_name}</h1>
          {introLead.lead && <p className="mb-3 break-words text-[16px] leading-relaxed text-[#526358]"><NoBreak text={introLead.lead} /></p>}

          {hasSelection && <button type="button" onClick={() => document.getElementById('intro')?.scrollIntoView({ behavior: 'smooth', block: 'start' })} className="mb-2 w-fit min-h-[40px] text-left text-[15px] font-bold text-[#244E3D] underline underline-offset-4">看小莊的選品理由 →</button>}

          {/* 評分一行（台灣購物網站的習慣：名稱下方就看得到幾顆星、幾則評價），點了跳到評價區 */}
          <button type="button" onClick={goReviews}
            className="mb-3 flex w-fit items-center gap-2 text-[14px] text-gray-600 hover:text-[#244E3D]">
            {reviewCount > 0 ? (
              <>
                <span className="font-bold text-amber-600 tabular-nums">{initialReviews.summary.average.toFixed(1)}</span>
                <Stars value={initialReviews.summary.average} size={15} />
                <span className="underline underline-offset-2">{reviewCount} 則評價</span>
              </>
            ) : (
              <span className="underline underline-offset-2">{initialReviews.ready ? '商品評價・歡迎分享心得' : '查看商品評價'}</span>
            )}
          </button>

          {/*
            預售商品的出貨時間跟一般商品不同。從首頁或搜尋進到這一頁的人
            看不到預售頁的說明，如果不講清楚，他們會以為是立即出貨。
          */}
          {product.slug === PRESALE.productSlug && (
            <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-4 mb-4">
              <p className="font-bold text-amber-900 mb-1">🌿 這是預售商品</p>
              <p className="text-amber-800 text-[15px] leading-relaxed mb-2">
                油還在山上，現在下訂是預約今年這一批，預計 {PRESALE.shipMonth} 出貨。
              </p>
              <Link href="/camellia-oil"
                className="inline-flex items-center gap-1 font-bold text-amber-900 underline min-h-[44px]">
                看完整介紹與出貨時程 →
              </Link>
            </div>
          )}

          {!selectedVariant && (
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 mb-4">
              <span className="break-words text-[28px] font-bold leading-tight text-[#244E3D]">{priceRange}</span>
              {offer.availableCount > 0 && !offer.giftOnly && <span className="text-sm text-[#526358]">{offer.giftAvailable ? '另有免費贈送規格' : '依所選規格計價'}</span>}
            </div>
          )}
          {selectedVariant && (
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 mb-4">
              <span className="text-3xl font-bold text-[#244E3D]">{variantPrice(selectedVariant)}</span>
              {selectedVariant.original_price && selectedVariant.original_price > selectedVariant.sale_price && (
                <>
                  <span className="text-gray-600 line-through text-lg">{formatPrice(selectedVariant.original_price)}</span>
                  <span className="bg-[#F7EBD5] text-[#77511A] text-sm font-bold px-2 py-0.5 rounded-lg">
                    省 {formatPrice(selectedVariant.original_price - selectedVariant.sale_price)}
                  </span>
                </>
              )}
              {/* 已售數量 —— 社會證明，滿 5 件才顯示，跟價格放同一行省一整列 */}
              {(product.sales_count || 0) >= 5 && (
                <span className="text-sm font-bold text-orange-700">
                  🔥 {(product.sales_count || 0) >= 100 ? '熱銷・' : ''}已售 {product.sales_count} 件
                </span>
              )}
            </div>
          )}

          {activeVariants.length > 0 && (
            <div id="variant-picker" className="mb-4 scroll-mt-24">
              <div className="mb-2 flex flex-wrap items-baseline justify-between gap-1">
                <p className="text-[16px] font-bold text-[#244E3D]">選擇規格</p>
                {!selectedVariant && multiVariant && <span className="text-[13px] font-semibold text-[#8C601F]">請先選擇規格</span>}
              </div>
              <VariantOptions variants={activeVariants} selectedId={selectedVariant?.id}
                onSelect={v => { if (v.stock_qty > 0) { setSelectedVariant(v); setQty(1) } }} />
              {selectedVariant && (
                <div className="mt-1 flex min-w-0 flex-wrap items-center justify-between gap-x-2">
                  <p className="flex items-center gap-1.5 text-[13px] text-[#526358]">
                    <span className={`h-2 w-2 shrink-0 rounded-full ${inStock ? 'bg-green-500' : 'bg-red-400'}`} />
                    {inStock ? `庫存 ${selectedVariant.stock_qty} 件` : '此規格已售完'}
                  </p>
                  {selectedVariant.image_url && (
                    <button type="button" onClick={() => setZoomImage(selectedVariant.image_url || null)} className="inline-flex min-h-[44px] items-center gap-1 text-[14px] font-semibold text-[#244E3D] underline underline-offset-2">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4" aria-hidden><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5M7.5 10.5h6M10.5 7.5v6" strokeLinecap="round"/></svg>
                      放大規格圖片
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {selectedVariant && inStock && (
            <div className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-[#E1E5D9] bg-white px-3 py-3">
              <span className="text-sm font-bold text-gray-700">數量</span>
              <div className="flex items-center gap-1.5">
                <button aria-label="減少數量" disabled={qty <= 1} onClick={() => setQty(q => Math.max(1, q - 1))}
                  className="w-11 h-11 rounded-xl border-2 border-gray-200 hover:border-green-500 font-bold text-xl flex items-center justify-center transition-colors">−</button>
                <span className="w-10 text-center font-bold text-xl">{qty}</span>
                <button aria-label="增加數量" disabled={qty >= selectedVariant.stock_qty} onClick={() => setQty(q => Math.min(selectedVariant?.stock_qty || 1, q + 1))}
                  className="w-11 h-11 rounded-xl border-2 border-gray-200 hover:border-green-500 font-bold text-xl flex items-center justify-center transition-colors">+</button>
              </div>
              <span className="ml-auto text-[14px] text-gray-500">小計 <b className="text-[17px] tabular-nums text-[#244E3D]">{variantPrice(selectedVariant, qty)}</b></span>
            </div>
          )}

          <div className="hidden md:flex flex-row gap-3">
            <button onClick={handleAddToCart} disabled={!canBuy}
              className="flex-1 border-2 border-[#244E3D] text-[#244E3D] hover:bg-[#244E3D] hover:text-white font-bold py-3.5 rounded-xl text-base transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
              {canBuy ? '加入購物車' : '已售完'}
            </button>
            <button onClick={handleBuyNow} disabled={!canBuy}
              className="flex-1 bg-[#244E3D] hover:bg-green-800 text-white font-bold py-3.5 rounded-xl text-base transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
              {canBuy ? '立即購買' : '已售完'}
            </button>
          </div>

          {introLead.rest && <p className="mt-3 break-words text-[15px] leading-relaxed text-[#526358]"><NoBreak text={introLead.rest} /></p>}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E1E5D9] bg-[#F7F5EE] px-3 py-2.5 text-[13px] text-[#526358]">
            <span>免註冊下單・依結帳選項配送</span>
            <a href="https://line.me/ti/p/yJdrshwviU" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center font-bold text-[#244E3D] underline underline-offset-2">LINE 詢問商品 →</a>
          </div>
        </div>
      </div>

      {/*
        ─── 商品資訊：分頁籤＋三段 ───
        以前六張卡片一路往下排，手機上要滑很久、找不到想看的。改成跟台灣
        購物網站一樣：上方一排「商品介紹／成分規格／評價」分頁籤黏在表頭下，
        點了直接跳過去；長的介紹先收起來，成分與注意事項用摺疊列。
      */}
      <div className="mx-auto max-w-3xl">
        <SectionTabs items={tabs} />
        <div className="space-y-4">
          {/* 商品介紹：整篇依小標分區，每區各自的樣式（components/front/ProductDescription.tsx）。
              長的先收起來一部分，按「展開完整介紹」看全部 */}
          {hasIntro && (
            <section id="intro" className="scroll-mt-36" aria-label="商品介紹">
              <ProductDescription text={descText} shortIntro={product.short_intro} timings={timingLabels(product.intake_timing)} />
            </section>
          )}

          <ProductReviews productId={product.id} productSlug={product.slug} productName={product.product_name}
            initial={initialReviews} formOpen={reviewFormOpen} setFormOpen={setReviewFormOpen} />
        </div>
      </div>

      <div className="mx-auto max-w-3xl">
        {/* ─── 你可能也會喜歡 ─── 伺服器算好的 6 件：常一起買 > 同類 > 熱銷 */}
        <ProductRecommendations items={recommended} />

        {/*
          ─── 延伸閱讀（健康知識）───
          商品頁連到文章，補上「商品 → 文章」這個方向的內部連結。
          以前是三張大圖卡，手機上疊起來將近一整屏半，把頁面拉得很長；
          現在改成精簡清單：小縮圖＋標題＋閱讀時間，一篇一列約 80px。
          沒有夠相關的文章時整區不顯示 —— 推不相關的文章比不推更傷信任。
        */}
        {relatedArticles.length > 0 && (
          <section className="mt-8 rounded-2xl border border-gray-100 bg-white px-4 pb-1 pt-4 shadow-sm" aria-labelledby="related-articles-heading">
            <h2 id="related-articles-heading" className="text-[17px] font-bold text-gray-900">延伸閱讀</h2>
            <ul className="mt-1 divide-y divide-gray-100">
              {relatedArticles.map(({ article, reason }) => (
                <li key={article.id}>
                  <Link href={`/health-articles/${article.slug}`} className="group flex items-center gap-3 py-3">
                    <span className="relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-xl bg-green-50">
                      {article.cover_image_url
                        ? <Image src={article.cover_image_url} alt="" fill className="object-cover" sizes="56px" />
                        : <span className="flex h-full items-center justify-center text-xl">📖</span>}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="line-clamp-2 text-[15px] font-bold leading-snug text-gray-800 group-hover:text-[#244E3D]">
                        {article.title}
                      </span>
                      <span className="mt-0.5 block truncate text-[13px] text-gray-500">
                        {reason}{article.reading_minutes ? `・閱讀約 ${article.reading_minutes} 分鐘` : ''}
                      </span>
                    </span>
                    <span className="flex-shrink-0 text-xl text-gray-300 group-hover:text-[#244E3D]" aria-hidden>›</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {/* Social share — LINE / Facebook / Copy */}
      <SocialShareButtons
        url={`${SITE_URL}/products/${product.slug}`}
        title={`${product.product_name} | 健康優選`}
        heading="把這款商品分享給家人朋友"
        subtext="覺得不錯的話，傳給可能用得上的人"
        theme="green"
      />

      {/* 底部固定購買列的墊片在 FrontShell（頁尾下面），這裡不再墊，否則頁尾上方會空一大段 */}

      {zoomImage && (
        <button type="button" onClick={() => setZoomImage(null)} aria-label="關閉放大圖片" className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 p-4">
          <span className="relative h-full max-h-[80vh] w-full max-w-lg"><Image src={zoomImage} alt={selectedVariant?.variant_name || product.product_name} fill sizes="100vw" className="object-contain" /></span>
          <span aria-hidden className="absolute right-4 top-4 flex h-12 w-12 items-center justify-center rounded-full bg-white text-2xl text-[#273A32]">×</span>
        </button>
      )}

      {sheet && (
        <VariantPicker
          product={{ id: product.id, product_name: product.product_name, product_slug: product.slug, cover_image_url: product.cover_image_url, short_intro: product.short_intro, product_variants: product.product_variants }}
          preselect={false}
          initialVariantId={selectedVariant?.id}
          initialQuantity={qty}
          confirmLabel={sheet === 'buy' ? '立即購買' : sheet === 'cart' ? '加入購物車' : '確定'}
          onConfirm={confirmSheet}
          onClose={() => setSheet(null)}
        />
      )}

      {/*
        手機底部固定購買列：一排（約 70px，以前兩層約 150px），把畫面留給商品內容。
          • 左邊：已選的規格×數量＋總價；點了可以換規格
          • 已選好（或只有一種規格）：加入購物車／立即購買
          • 多種規格還沒選：只有一顆「選擇規格」—— 不會沒看規格就買下去
        小購物車鈕拿掉了：頁首就有購物車。字體調大的手機放不下一排時，按鈕自動換到第二行。
      */}
      <div className="md:hidden fixed inset-x-0 bottom-0 z-40 bottom-skirt border-t border-[#E1E5D9] bg-white px-3 pt-2.5 shadow-[0_-4px_16px_rgba(0,0,0,0.08)]"
        style={{ paddingBottom: 'calc(0.6rem + env(safe-area-inset-bottom))' }}>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => multiVariant && anyInStock && setSheet('choose')} disabled={!multiVariant || !anyInStock}
            className="min-w-0 flex-1 text-left leading-tight max-[370px]:basis-full big:basis-full">
            {selectedVariant ? (
              <>
                <span className="block line-clamp-2 break-words text-[12px] text-[#526358]">
                  已選 {selectedVariant.variant_name}{qty > 1 ? ` ×${qty}` : ''}{multiVariant && <span className="ml-1 font-bold text-[#244E3D]">更換 ▾</span>}
                </span>
                <span className="block break-words text-[19px] font-bold tabular-nums text-[#244E3D]">{variantPrice(selectedVariant, qty)}</span>
              </>
            ) : (
              <>
                <span className="block text-[12px] font-bold text-amber-700">{anyInStock ? '尚未選規格' : '暫無庫存'}</span>
                <span className="block break-words text-[16px] font-bold tabular-nums text-[#244E3D]">{priceRange}</span>
              </>
            )}
          </button>
          {selectedVariant || !multiVariant ? (
            <span className="flex shrink-0 min-w-0 gap-2 max-[370px]:w-full big:w-full">
              <button onClick={handleAddToCart} disabled={!canBuy}
                className="min-h-[48px] whitespace-nowrap rounded-xl border-2 border-[#244E3D] px-2.5 text-[15px] font-bold text-[#244E3D] active:bg-green-50 disabled:opacity-40 max-[370px]:flex-1 big:flex-1">
                {canBuy ? '加入購物車' : '已售完'}
              </button>
              <button onClick={handleBuyNow} disabled={!canBuy}
                className="min-h-[48px] whitespace-nowrap rounded-xl bg-[#244E3D] px-3 text-[15px] font-bold text-white active:bg-green-800 disabled:opacity-40 max-[370px]:flex-1 big:flex-1">
                {canBuy ? '立即購買' : '已售完'}
              </button>
            </span>
          ) : (
            <button onClick={() => setSheet('choose')} disabled={!anyInStock}
              className="min-h-[48px] whitespace-nowrap rounded-xl bg-[#244E3D] px-6 text-[16px] font-bold text-white active:bg-green-800 disabled:opacity-40 max-[370px]:w-full big:w-full">
              {anyInStock ? '選擇規格' : '已售完'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

/** 「Omega-3」這種有連字號的詞不要斷在「-」後面 */
function NoBreak({ text }: { text: string }) {
  return <>{hyphenTokens(text).map(([t, keep], i) => keep ? <span key={i} className="whitespace-nowrap">{t}</span> : t)}</>
}
