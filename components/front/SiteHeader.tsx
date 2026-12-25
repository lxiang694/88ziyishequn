'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useCart } from './CartContext'
import UserMenu from './UserMenu'

/**
 * 前台表頭。
 *
 * 「上一頁」放在表頭最左邊（首頁以外的每一頁），跟手機 App 的返回鍵同一個位置：
 * 表頭一直固定在最上面，捲到哪都按得到，也不會像以前的浮動按鈕那樣蓋住商品圖片。
 * 回首頁就點旁邊的「健康優選」Logo（手機的底部導覽列也有「首頁」）。
 */
export default function SiteHeader() {
  const { totalItems } = useCart()
  const pathname = usePathname()
  const router = useRouter()
  const isHome = pathname === '/'

  const [compact, setCompact] = useState(false)
  useEffect(() => {
    let small = false
    const sync = () => {
      const next = window.scrollY > (small ? 32 : 88)
      if (small !== next) {
        small = next
        setCompact(next)
      }
    }
    sync()
    window.addEventListener('scroll', sync, { passive: true })
    return () => window.removeEventListener('scroll', sync)
  }, [])

  // 有上一頁就回上一頁；從 LINE 連結直接打開的（沒有上一頁）就回首頁
  const goBack = () => {
    if (typeof window !== 'undefined' && window.history.length > 1) router.back()
    else router.push('/')
  }

  return (
    <header className="fixed inset-x-0 top-0 z-40 bg-[#FFFDF7] text-[#244E3D] shadow-[0_2px_10px_rgba(29,80,61,0.08)]">
      <div className={`mx-auto flex max-w-5xl items-center justify-between gap-1 px-3 sm:gap-3 sm:px-4 motion-safe:transition-[height] motion-safe:duration-200 ${compact ? 'h-[52px] sm:h-16' : 'h-[60px] sm:h-20'}`}>

        <div className="flex min-w-0 items-center gap-1 sm:gap-2">
        {!isHome && (
          <button type="button" onClick={goBack} aria-label="回上一頁"
            className="-ml-2 flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full text-[#244E3D] transition-colors hover:bg-green-50 active:bg-green-100">
            <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
        )}

        {/* Logo：點了回首頁 */}
        <Link href="/" className="flex min-w-0 min-h-[44px] items-center gap-2 sm:gap-3 no-underline" aria-label="健康優選首頁">
          <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg"
            className={`shrink-0 motion-safe:transition-all ${compact ? 'h-7 w-7 sm:h-9 sm:w-9' : 'h-8 w-8 sm:h-11 sm:w-11'}`}>
            <defs>
              <linearGradient id="logoGrad" x1="0" y1="0" x2="48" y2="48">
                <stop offset="0" stopColor="#244E3D"/>
                <stop offset="1" stopColor="#3E7155"/>
              </linearGradient>
            </defs>
            <rect width="48" height="48" rx="14" fill="url(#logoGrad)"/>
            {/* Stylized leaf — natural health theme */}
            <path
              d="M35 12 C 33 24, 25 32, 14 33 C 14 22, 22 14, 35 12 Z"
              fill="#ffffff"
              opacity="0.97"
            />
            {/* Leaf vein */}
            <path
              d="M34 13 L 19 28"
              stroke="#244E3D"
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity="0.45"
            />
            {/* Small accent dot for premium feel */}
            <circle cx="36" cy="34" r="2.5" fill="#C89343"/>
          </svg>
          {/* 字體調大、或螢幕窄於 340px（舊款小手機）時藏起品牌字，只留綠色圖示：
              留給會員、購物車按鈕，不再被蓋住或被截成「健康…」 */}
          <span className="min-w-0 leading-tight big:hidden max-[340px]:hidden">
            <span className="block truncate text-lg min-[380px]:text-xl font-bold tracking-wide text-[#244E3D]">健康優選</span>
            <span className="hidden sm:block mt-1 text-[11px] tracking-widest text-[#62745e]">88 自醫社群</span>
          </span>
        </Link>
        </div>

        {/* Nav */}
        <nav aria-label="會員與購物車"
          className="flex shrink-0 items-center gap-1 sm:gap-3 [&>div>button]:min-w-[44px] [&>div>button]:justify-center [&>div>button]:rounded-full [&>div>button]:border-0 [&>div>button]:bg-transparent [&>div>button]:px-1.5 [&>div>button]:py-1 [&>div>button]:text-[#244E3D] [&>div>button:hover]:bg-green-50 [&>div>button>svg:first-child]:h-6 [&>div>button>svg:first-child]:w-6">
          <UserMenu />

          <Link href="/cart"
            className="relative flex items-center gap-1.5 rounded-full bg-[#E6EFE8] px-3 py-2 text-base font-bold text-[#244E3D] transition-colors hover:bg-green-100 sm:px-5"
            style={{ minHeight: '44px' }}
          >
            <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <span className="whitespace-nowrap">購物車</span>
            {totalItems > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#A66E2B] px-1 text-[13px] font-bold leading-none text-white ring-2 ring-[#FFFDF7]">
                {totalItems > 99 ? '99+' : totalItems}
              </span>
            )}
          </Link>
        </nav>
      </div>
    </header>
  )
}
