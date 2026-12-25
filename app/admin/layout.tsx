'use client'
import { useState, useEffect, useCallback, useRef } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Toaster } from 'react-hot-toast'
import toast from 'react-hot-toast'
import { ADMIN_LOGIN_PATH } from '@/lib/adminSessionPolicy'
import { filterAdminGroups, activeAdminItem } from '@/lib/adminNavigation'
import AdminIcon from '@/components/admin/AdminIcon'

interface AdminInfo { id: number; name: string; role_key: string; role_name: string; permissions: string[] }

const SEEN_KEY = 'audit_downloads_seen_at'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [admin, setAdmin] = useState<AdminInfo | null>(null)
  const [checked, setChecked] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [downloadAlerts, setDownloadAlerts] = useState(0)
  const [navQuery, setNavQuery] = useState('')
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({ '商品與知識': true, '客戶與行銷': true, '系統設定': true })
  const searchRef = useRef<HTMLInputElement>(null)
  const menuButton = useRef<HTMLButtonElement>(null)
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

  useEffect(() => {
    setSidebarOpen(false)
    setNavQuery('')
  }, [pathname])

  useEffect(() => {
    if (!sidebarOpen) return
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSidebarOpen(false)
        menuButton.current?.focus()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [sidebarOpen])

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

  const groups = filterAdminGroups(admin.permissions)
  const active = activeAdminItem(pathname, groups.flatMap(g => g.items))
  const filteredGroups = filterAdminGroups(admin.permissions, navQuery)
  const closeMenu = () => { setSidebarOpen(false); setNavQuery('') }
  const openSearch = () => {
    setSidebarOpen(true)
    window.setTimeout(() => searchRef.current?.focus(), 30)
  }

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
    <div className="min-h-screen flex font-sans bg-[#f3f6f4] text-[#233c34]">
      {sidebarOpen && <button type="button" aria-label="關閉導覽" className="fixed inset-0 bg-[#132920]/45 z-40 lg:hidden" onClick={closeMenu} />}
      <aside id="admin-navigation" aria-label="後台功能導覽" className={`fixed inset-y-0 left-0 z-50 w-[min(86vw,310px)] lg:w-[254px] bg-white border-r border-[#e1e8e3] flex-col lg:sticky lg:top-0 lg:h-screen lg:h-[100dvh] lg:shrink-0 ${sidebarOpen ? 'flex' : 'hidden lg:flex'}`}>
        <div className="px-5 py-5 flex items-center gap-3">
          <Link href="/admin/dashboard" onClick={closeMenu} className="flex min-w-0 flex-1 items-center gap-3">
            <div className="w-10 h-10 shrink-0 rounded-xl bg-[#24664e] text-white flex items-center justify-center font-bold text-lg">健</div>
            <div className="min-w-0"><p className="font-bold text-[17px] leading-tight text-[#203e32]">健康優選</p><p className="text-[13px] text-[#667c71] mt-1">營運管理</p></div>
          </Link>
          <button onClick={closeMenu} aria-label="關閉選單" className="lg:hidden p-2 rounded-lg hover:bg-gray-100"><AdminIcon name="close" /></button>
        </div>
        <div className="px-4 pb-3">
          <div className="flex items-center gap-2 bg-[#f4f7f5] border border-[#dfe8e2] rounded-xl px-3">
            <AdminIcon name="search" className="h-5 w-5 shrink-0 text-[#658073]" />
            <input ref={searchRef} aria-label="搜尋後台功能" type="search" placeholder="搜尋功能" value={navQuery} onChange={e => setNavQuery(e.target.value)}
              className="w-full min-w-0 bg-transparent py-2.5 text-[15px] outline-none text-[#203e32]" />
          </div>
        </div>
        <nav className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-3 pb-4">
          {filteredGroups.length === 0 && <p className="p-4 text-sm text-gray-500">沒有符合的功能</p>}
          {filteredGroups.map(group => {
            const hasActive = group.items.some(i => i.href === active?.href)
            const expanded = !!navQuery.trim() || hasActive || !collapsed[group.title]
            return (
              <section key={group.title} className="mb-3">
                <button type="button" aria-expanded={expanded} disabled={!!navQuery.trim() || hasActive}
                  onClick={() => setCollapsed(c => ({ ...c, [group.title]: !c[group.title] }))}
                  className="w-full flex items-center justify-between px-3 py-2 text-[13px] font-semibold text-[#72877c]">
                  {group.title}<AdminIcon name="down" className={`h-4 w-4 transition-transform ${expanded ? '' : '-rotate-90'}`} />
                </button>
                {expanded && <div className="space-y-0.5">
                  {group.items.map(item => {
                    const selected = active?.href === item.href
                    return <Link key={item.href} href={item.href} onClick={closeMenu} aria-current={selected ? 'page' : undefined}
                      className={`min-h-[44px] flex items-center gap-3 rounded-lg px-3 py-2 text-[14px] transition-colors ${selected ? 'bg-[#e5f0e9] font-bold text-[#245f48]' : 'text-[#4a6055] font-medium hover:bg-[#f0f5f1]'}`}>
                        <AdminIcon name={item.icon} className="h-5 w-5 shrink-0" />
                        <span className="flex-1 min-w-0">{item.label}</span>
                        {item.href === '/admin/audit' && downloadAlerts > 0 && <span className="min-w-5 px-1.5 rounded-full bg-red-100 text-red-700 text-[12px] font-bold text-center">{downloadAlerts > 99 ? '99+' : downloadAlerts}</span>}
                        {selected && <span className="h-1.5 w-1.5 rounded-full bg-[#24664e] shrink-0" />}
                      </Link>
                  })}
                </div>}
              </section>
            )
          })}
        </nav>
        <div className="border-t border-[#e1e8e3] px-4 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] flex items-center gap-3">
          <div className="flex shrink-0 h-10 w-10 items-center justify-center rounded-full bg-[#e5f0e9] font-semibold text-[#24664e]">{admin.name?.slice(0, 1) || '管'}</div>
          <div className="min-w-0 flex-1"><p className="text-sm font-bold truncate">{admin.name}</p><p className="text-[12px] text-[#657a70] truncate">{roleLabel[admin.role_key] || admin.role_key}</p></div>
          <button onClick={handleLogout} aria-label="登出" title="登出" className="p-2.5 rounded-lg text-[#52695e] hover:bg-red-50 hover:text-red-700"><AdminIcon name="logout" /></button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 bg-white border-b border-[#e1e8e3] px-3 sm:px-6 min-h-[60px] flex items-center gap-3">
          <button ref={menuButton} onClick={() => setSidebarOpen(true)} aria-label="開啟功能選單" aria-controls="admin-navigation" aria-expanded={sidebarOpen} className="lg:hidden h-10 w-10 flex items-center justify-center rounded-xl border border-[#dae5dd] hover:bg-[#f4f7f5]"><AdminIcon name="menu" /></button>
          <span className="min-w-0 truncate text-[15px] font-bold text-[#29483a]">{active?.label || '後台'}</span>
          <div className="ml-auto flex items-center gap-2 sm:gap-4 shrink-0">
            <button aria-label="搜尋後台功能" onClick={openSearch} className="flex h-10 w-10 lg:hidden items-center justify-center rounded-xl text-[#52695e] hover:bg-[#f0f5f1]"><AdminIcon name="search" /></button>
            <button onClick={openSearch} className="hidden lg:flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-[#52695e] hover:bg-[#f0f5f1]"><AdminIcon name="search" />搜尋功能</button>
            <Link href="/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 px-2 py-2 text-sm font-semibold text-[#24664e] hover:underline">
              前往前台 <AdminIcon name="external" className="h-4 w-4" />
            </Link>
          </div>
        </header>
        {sessionError && <div role="status" className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-sm text-amber-900 flex flex-wrap items-center gap-2">
          網路連線不穩，已保留目前畫面。
          <button className="underline font-semibold" onClick={() => retrySession.current()}>重新連線</button>
        </div>}
        <main className="flex-1 min-w-0 p-4 md:p-6">{children}</main>
      </div>
      <Toaster position="top-center" toastOptions={{ duration: 3000, style: { fontSize: '15px', fontWeight: '600' } }} />
    </div>
  )
}
