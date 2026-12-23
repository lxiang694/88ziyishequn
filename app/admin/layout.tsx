'use client'
import { useState, useEffect, useCallback, useRef } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Toaster } from 'react-hot-toast'
import toast from 'react-hot-toast'
import { ADMIN_LOGIN_PATH } from '@/lib/adminSessionPolicy'

interface AdminInfo { id: number; name: string; role_key: string; role_name: string; permissions: string[] }

const SEEN_KEY = 'audit_downloads_seen_at'

const NAV = [
  { href: '/admin/dashboard', label: '📊 儀表板', perms: [] },
  { href: '/admin/quick-order', label: '⚡ 智慧訂單助手', perms: ['orders.create','all'] },
  { href: '/admin/orders', label: '📦 訂單管理', perms: ['orders.view','orders.status','orders.status.ship','orders.edit','all'] },
  { href: '/admin/myship', label: '🚚 賣貨便轉單', perms: ['orders.transfer','all'] },
  { href: '/admin/myship/labels', label: '　└ 面單處理', perms: ['orders.transfer','all'] },
  { href: '/admin/stores', label: '　└ 門市管理', perms: ['orders.transfer','all'] },
  { href: '/admin/group-buy', label: '🧊 團購管理', perms: ['group_buy.manage','all'] },
  { href: '/admin/products', label: '🛍️ 商品管理', perms: ['products.all','all'] },
  { href: '/admin/products/categories', label: '　└ 批次指派分類', perms: ['products.all','all'] },
  { href: '/admin/products/images', label: '　└ 圖片壓縮', perms: ['products.all','all'] },
  { href: '/admin/reviews', label: '　└ 商品評價', perms: ['products.all','all'] },
  { href: '/admin/categories', label: '🏷️ 健康分類', perms: ['products.all','categories.all','all'] },
  { href: '/admin/articles', label: '📚 健康知識', perms: ['products.all','all'] },
  { href: '/admin/nutrients', label: '　└ 營養素百科', perms: ['products.all','all'] },
  // reports: super_admin + customer_service
  { href: '/admin/reports', label: '📈 銷售報表', perms: ['all', 'orders.view'] },
  { href: '/admin/funnel', label: '🔻 下單漏斗', perms: ['all', 'orders.view'] },
  { href: '/admin/crm', label: '💚 客戶經營', perms: ['all', 'orders.view'] },
  { href: '/admin/referrals', label: '　└ 好友推薦', perms: ['all', 'orders.view'] },
  { href: '/admin/customers', label: '🔁 復購分析', perms: ['all', 'orders.view'] },
  { href: '/admin/events', label: '📅 社群活動', perms: ['all', 'events.view'] },
  { href: '/admin/popups', label: '💬 前台彈窗', perms: ['all', 'site_popup.manage'] },
  { href: '/admin/home-banner', label: '🖼️ 首頁橫幅', perms: ['all', 'site_popup.manage'] },
  { href: '/admin/members', label: '👤 會員管理', perms: ['all'] },
  { href: '/admin/traffic', label: '📡 流量監控', perms: ['all'] },
  { href: '/admin/search-insights', label: '🔎 搜尋分析', perms: ['all'] },
  { href: '/admin/audit', label: '🛡️ 稽核日誌', perms: ['all'] },
  { href: '/admin/users', label: '👥 帳號管理', perms: ['all'] },
]

function hasAccess(perms: string[], required: string[]) {
  if (!required.length) return true
  return perms.includes('all') || required.some(p => perms.includes(p))
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [admin, setAdmin] = useState<AdminInfo | null>(null)
  const [checked, setChecked] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [downloadAlerts, setDownloadAlerts] = useState(0)
  const isLoginPage = pathname === '/admin/login'

  const [sessionError, setSessionError] = useState(false)
  const loggingOut = useRef(false)
  const retrySession = useRef<() => void>(() => {})

  useEffect(() => {
    if (isLoginPage) { setChecked(true); return }
    let mounted = true
    let busy = false
    const controller = new AbortController()
    const check = async () => {
      if (!mounted || busy || loggingOut.current) return
      busy = true
      try {
        const r = await fetch('/api/admin/auth/me', { cache: 'no-store', signal: controller.signal })
        if (!mounted || loggingOut.current) return
        if (r.status === 401) {
          setAdmin(null)
          setSessionError(false)
          router.replace(ADMIN_LOGIN_PATH)
          return
        }
        if (!r.ok) throw new Error('session temporarily unavailable')
        const d = await r.json()
        if (!mounted || loggingOut.current) return
        if (!d.success || !d.data) throw new Error('invalid response')
        setAdmin(d.data)
        setSessionError(false)
      } catch {
        if (mounted && !loggingOut.current) setSessionError(true)
      } finally {
        busy = false
        if (mounted && !loggingOut.current) setChecked(true)
      }
    }
    const onVisible = () => { if (document.visibilityState === 'visible') void check() }
    retrySession.current = () => { void check() }
    void check()
    window.addEventListener('focus', onVisible)
    window.addEventListener('pageshow', onVisible)
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('online', onVisible)
    const interval = window.setInterval(onVisible, 5 * 60 * 1000)
    return () => {
      mounted = false
      controller.abort()
      window.clearInterval(interval)
      window.removeEventListener('focus', onVisible)
      window.removeEventListener('pageshow', onVisible)
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('online', onVisible)
    }
  }, [pathname, isLoginPage, router])

  // 記錄每次頁面瀏覽（登入頁除外），供超級管理員稽核；用 ref 去重避免同頁重複記錄
  const loggedPathRef = useRef<string>('')
  useEffect(() => {
    if (isLoginPage || !admin) return
    if (loggedPathRef.current === pathname) return
    loggedPathRef.current = pathname
    fetch('/api/admin/audit', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'page_view', detail: pathname }),
    }).catch(() => {})
  }, [pathname, isLoginPage, admin])

  // 超級管理員：查詢自上次檢視後的資料下載筆數，顯示提示徽章
  const refreshAlerts = useCallback(() => {
    if (!admin?.permissions?.includes('all')) { setDownloadAlerts(0); return }
    const since = localStorage.getItem(SEEN_KEY) || ''
    const params = new URLSearchParams({ type: 'downloads_count' })
    if (since) params.set('since', since)
    fetch('/api/admin/audit?' + params).then(r => r.json()).then(d => {
      if (d.success) setDownloadAlerts(d.count || 0)
    }).catch(() => {})
  }, [admin])

  useEffect(() => { refreshAlerts() }, [refreshAlerts, pathname])
  useEffect(() => {
    const h = () => setDownloadAlerts(0)
    window.addEventListener('audit-seen', h)
    return () => window.removeEventListener('audit-seen', h)
  }, [])

  if (isLoginPage) return <>{children}<Toaster position="top-center" /></>
  if (!checked) return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="text-gray-600 text-lg">載入中...</div>
    </div>
  )
  if (!admin && sessionError) return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-6">
      <div className="bg-white rounded-xl p-6 text-center shadow-sm">
        <p className="font-semibold">暫時無法確認登入狀態</p>
        <p className="text-gray-600 mt-2">請確認網路連線，登入資訊仍保留。</p>
        <button onClick={() => retrySession.current()} className="btn-primary mt-4 px-6 py-3">重新連線</button>
      </div>
    </div>
  )
  if (!admin) return null

  const visibleNav = NAV.filter(item => hasAccess(admin.permissions, item.perms))

  const handleLogout = async () => {
    if (loggingOut.current) return
    loggingOut.current = true
    try {
      const r = await fetch('/api/admin/auth/me', { method: 'DELETE' })
      if (!r.ok) throw new Error('logout failed')
      setAdmin(null)
      window.location.replace(ADMIN_LOGIN_PATH)
    } catch {
      loggingOut.current = false
      toast.error('暫時無法登出，請重試')
    }
  }

  const roleLabel: Record<string, string> = {
    super_admin: '超級管理員',
    customer_service: '客服人員',
    shipper: '出貨人員',
    product_manager: '商品管理',
    event_staff: '社群活動人員',
    care_staff: '陪診客服',
  }

  return (
    <div className="min-h-screen bg-gray-100 flex font-sans">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-60 bg-gray-900 text-white flex flex-col transition-transform duration-200 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 lg:static lg:flex`}>
        <div className="p-5 border-b border-gray-700 flex items-center gap-3">
          <div className="w-9 h-9 bg-green-500 rounded-xl flex items-center justify-center font-bold text-lg flex-shrink-0">健</div>
          <div>
            <p className="font-bold text-sm leading-tight">健康優選後台</p>
            <p className="text-gray-600 text-[13px] mt-0.5">管理系統</p>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          {visibleNav.map(item => (
            <Link key={item.href} href={item.href} onClick={() => setSidebarOpen(false)}
              className={`flex items-center px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors ${pathname.startsWith(item.href) ? 'bg-green-600 text-white' : 'text-gray-300 hover:bg-gray-800 hover:text-white'}`}>
              <span className="flex-1">{item.label}</span>
              {item.href === '/admin/audit' && downloadAlerts > 0 && (
                <span className="ml-2 min-w-5 h-5 px-1.5 flex items-center justify-center bg-red-500 text-white text-[13px] font-bold rounded-full">
                  {downloadAlerts > 99 ? '99+' : downloadAlerts}
                </span>
              )}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-gray-700">
          <p className="text-white font-bold text-sm">{admin.name}</p>
          <p className="text-gray-600 text-[13px] mt-0.5 mb-3">{roleLabel[admin.role_key] || admin.role_key}</p>
          <button onClick={handleLogout} className="text-gray-600 hover:text-red-400 text-sm transition-colors flex items-center gap-1.5">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            登出
          </button>
        </div>
      </aside>

      {sidebarOpen && <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="bg-white shadow-sm px-4 py-3 flex items-center sticky top-0 z-20 gap-3">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-lg hover:bg-gray-100" aria-label="選單">
            <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <span className="text-gray-500 text-sm font-medium hidden sm:block">
            {visibleNav.find(n => pathname.startsWith(n.href))?.label?.replace(/^[^\s]+ /, '') || '後台'}
          </span>
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden md:flex items-center gap-1.5 text-[13px] text-gray-600">
              <span className="w-2 h-2 rounded-full bg-green-400 inline-block"></span>
              {admin.name}
            </span>
            <Link href="/" target="_blank" className="text-sm text-green-700 hover:text-green-800 font-semibold hover:underline">
              前往前台 →
            </Link>
          </div>
        </header>
        {sessionError && <div role="status" className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-sm text-amber-900 flex flex-wrap items-center gap-2">
          網路連線不穩，已保留目前畫面。
          <button className="underline font-semibold" onClick={() => retrySession.current()}>重新連線</button>
        </div>}
        <main className="flex-1 p-4 md:p-6 overflow-auto">{children}</main>
      </div>
      <Toaster position="top-center" toastOptions={{ duration: 3000, style: { fontSize: '15px', fontWeight: '600' } }} />
    </div>
  )
}

