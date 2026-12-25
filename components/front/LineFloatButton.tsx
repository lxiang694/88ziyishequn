'use client'
import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { useKeyboardOpen } from './useKeyboardOpen'

export default function LineFloatButton() {
  const pathname = usePathname()
  // 打字時（鍵盤開著）隱藏，避免蓋住輸入框；判斷方式見 useKeyboardOpen
  const inputFocused = useKeyboardOpen()
  // 往下捲時縮到右邊邊緣、變淡，不擋住正在讀的字；停下來約 1 秒後回來
  const [scrolling, setScrolling] = useState(false)
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>
    const onScroll = () => { setScrolling(true); clearTimeout(t); t = setTimeout(() => setScrolling(false), 900) }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { window.removeEventListener('scroll', onScroll); clearTimeout(t) }
  }, [])

  // 會員首頁及登入、註冊頁已有直接可見的 LINE 客服入口，避免浮鈕蓋住功能按鈕和表單。
  if (['/account', '/login', '/signup'].includes(pathname)) return null
  // 後台不顯示
  if (pathname.startsWith('/admin')) return null
  // 團購頁的商品數量按鈕在畫面右側，浮鈕會蓋住「＋」；團購頁的常見問題裡已有 LINE 連結
  if (pathname.startsWith('/group-buy')) return null

  // 購物車 / 結帳頁底部有固定結帳條 → 手機時把浮鈕升到結帳條上方，避免遮住主要按鈕
  const hasBottomBar = pathname === '/cart' || pathname === '/checkout'
  // 商品頁底部是固定購買列（一排，約 76px 高），浮鈕升到它上方
  const onProductPage = pathname.startsWith('/products/')
  const onShopPage = pathname === '/shop' || pathname.startsWith('/shop/')
  const mobileBottom = hasBottomBar
    ? 'bottom-[calc(210px+env(safe-area-inset-bottom))]'
    : onProductPage
    ? 'bottom-[calc(92px+env(safe-area-inset-bottom))]'
    : 'bottom-[calc(72px+env(safe-area-inset-bottom))]'
  // 商品分類頁（手機）：每一列商品的「＋購物車」都在右邊，浮鈕放哪裡都會蓋到東西
  // （右下蓋購物車、左下蓋分類）。手機改成分類欄最下面的「LINE 客服」，電腦版照舊
  const mobileHidden = onShopPage || onProductPage ? 'max-md:hidden' : ''
  const isHome = pathname === '/'

  return (
    <a
      href="https://line.me/ti/p/yJdrshwviU"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="LINE 聯絡客服"
      className={`fixed right-4 z-[45] ${mobileBottom} ${mobileHidden} md:bottom-6 flex items-center justify-center gap-2 ${isHome ? 'bg-[#244E3D] hover:bg-[#193B2D] max-md:right-1 max-md:shadow-md' : 'bg-[#00B900] hover:bg-[#00a000]'} text-white rounded-full shadow-xl transition-all duration-200 hover:scale-105 active:scale-95 w-12 h-12 md:w-auto md:h-auto md:px-4 md:py-2.5 ${inputFocused ? 'hidden' : ''} ${scrolling ? 'max-md:translate-x-9 max-md:opacity-60' : ''}`}
    >
      <svg width="24" height="24" viewBox="0 0 48 48" fill="white" xmlns="http://www.w3.org/2000/svg" className="flex-shrink-0">
        <path d="M24 4C13 4 4 11.8 4 21.4c0 8.3 7.4 15.3 17.4 16.7.7.1 1.6.5 1.8 1 .2.5.1 1.3 0 1.8l-.3 1.8c-.1.5-.4 2 1.8 1.1 2.2-.9 11.8-7 16.1-12C43.8 29 44 25.3 44 21.4 44 11.8 35 4 24 4z"/>
      </svg>
      <span className="font-bold text-sm hidden md:inline">客服</span>
    </a>
  )
}

