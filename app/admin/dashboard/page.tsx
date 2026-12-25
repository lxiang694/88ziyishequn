'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { formatPrice } from '@/lib/utils'
import { compareMetric, type OverviewData } from '@/lib/adminOverview'
import { ADMIN_ITEMS, canUseAdminItem } from '@/lib/adminNavigation'
import AdminIcon from '@/components/admin/AdminIcon'
import OverviewChart from '@/components/admin/OverviewChart'
import GroupBuyDashboard, { type GroupBuySummary } from '@/components/admin/GroupBuyDashboard'
import styles from '@/components/admin/dashboardLayout.module.css'

type Me = { name: string; permissions: string[]; role_key: string }
type RecentOrder = { id: number; order_no: string; customer_name: string; order_status: string; total_amount: number; created_at: string }
type MemberSummary = { total: number; new_today: number; new_previous: number; new_month: number }
const number = (v: number) => v.toLocaleString('zh-TW')
const statusStyle: Record<string,string> = {
  待確認: 'bg-amber-50 text-amber-800', 已確認: 'bg-sky-50 text-sky-800', 備貨中: 'bg-violet-50 text-violet-800',
  已出貨: 'bg-blue-50 text-blue-800', 已到店: 'bg-emerald-50 text-emerald-800', 已完成: 'bg-emerald-50 text-emerald-800', 已取消: 'bg-gray-100 text-gray-600',
}
const quick = ['/admin/quick-order','/admin/orders','/admin/myship','/admin/group-buy','/admin/products','/admin/reports']
const json = async (url: string) => {
  try {
    const r = await fetch(url, { cache: 'no-store' })
    if (!r.ok) return null
    const d = await r.json()
    return d.success ? d : null
  } catch { return null }
}
const twDate = (ms: number) => new Date(ms + 8*3600000).toISOString()
const shortTime = (iso: string, today: string) => {
  const str = twDate(Date.parse(iso))
  return str.slice(0,10)===today ? str.slice(11,16) : str.slice(5,10).replace('-','/')+' '+str.slice(11,16)
}

function StatCard({ label, value, previous, full, format = number, icon, href }: {
  label: string; value: number | null; previous: number | null; full?: number; format?: (n: number) => string; icon: string; href: string
}) {
  const change = value !== null && previous !== null ? compareMetric(value,previous) : null
  const tone = change?.delta && change.delta > 0 ? 'text-[#256746] bg-[#eaf4ed]' : change?.delta && change.delta < 0 ? 'text-[#a54840] bg-[#fcefeb]' : 'text-[#657b70] bg-[#f0f4f1]'
  return <Link href={href} className="min-w-0 block rounded-2xl bg-white border border-[#dfe8e2] p-3 sm:p-4 hover:border-[#8eb69e] transition-colors">
    <div className="flex items-center justify-between gap-1 text-[13px] font-semibold text-[#526d60]">
      <span>{label}</span><span className="flex shrink-0 h-8 w-8 rounded-lg bg-[#e9f2ec] text-[#357156] items-center justify-center"><AdminIcon name={icon} className="h-5 w-5" /></span>
    </div>
    <div className="mt-2 font-bold tracking-tight text-[#1e392e] text-[clamp(18px,4.5vw,26px)] leading-tight break-words tabular-nums">{value===null?'—':format(value)}</div>
    <div className="mt-3 flex flex-wrap gap-1.5 items-center text-[12px] sm:text-[13px]">
      {change ? <span className={`rounded-md px-2 py-0.5 font-bold tabular-nums ${tone}`}>
        {change.delta===0?'持平':change.percent===null?'昨日同期為 0':`${change.delta>0?'↑ +':'↓ '}${change.percent}%`}
      </span> : <span className="text-[#71877b]">暫無數據</span>}
      {change && change.delta !== 0 && <span className="text-[#60786b] tabular-nums">{change.delta>0?'+':'−'}{format(Math.abs(change.delta))}</span>}
    </div>
    <p className="mt-1 text-[12px] text-[#677e71] tabular-nums">昨日同期 {previous===null?'—':format(previous)}</p>
    {full !== undefined && <p className="mt-1 text-[12px] text-[#677e71] tabular-nums">昨日全天 {format(full)}</p>}
  </Link>
}

function Panel({ title, href, children, linkLabel = '查看全部' }: { title: string; href?: string; children: React.ReactNode; linkLabel?: string }) {
  return <section className={`${styles.panel} rounded-2xl bg-white border border-[#dfe8e2] p-4 sm:p-5`}>
    <div className={`${styles.panelHead} mb-3`}><h2 className="font-bold text-lg text-[#203e32] min-w-0">{title}</h2>
      {href && <Link href={href} className="text-sm font-semibold text-[#2d7255] flex items-center gap-1 shrink-0">{linkLabel}<AdminIcon name="right" className="h-4 w-4" /></Link>}
    </div>{children}
  </section>
}

export default function DashboardPage() {
  const [me,setMe] = useState<Me|null>(null)
  const [data,setData] = useState<OverviewData|null>(null)
  const [recent,setRecent] = useState<RecentOrder[]|null>(null)
  const [group,setGroup] = useState<GroupBuySummary|null>(null)
  const [members,setMembers] = useState<MemberSummary|null>(null)
  const [loading,setLoading] = useState(true)
  const [failed,setFailed] = useState(false)
  const busy = useRef(false)
  const mounted = useRef(true)
  const load = useCallback(async () => {
    if (busy.current) return
    busy.current = true
    setLoading(true)
    try {
      const [identity,overview] = await Promise.all([json('/api/admin/auth/me'),json('/api/admin/overview')])
      if (!mounted.current) return
      if (identity) setMe(identity.data)
      if (!overview || !identity) { setFailed(true); return }
      const next = overview.data as OverviewData
      setData(next); setFailed(false)
      const user = identity.data as Me
      const all = user.permissions.includes('all')
      const [orders,gb,mem] = await Promise.all([
        next.access.orders ? json('/api/admin/orders?limit=6&page=1') : null,
        all || user.permissions.includes('group_buy.manage') ? json('/api/admin/group-buy/dashboard') : null,
        all ? json('/api/admin/members?summary=1') : null,
      ])
      if (!mounted.current) return
      setRecent(orders?.data ?? null); setGroup(gb?.data ?? null); setMembers(mem?.data?.summary ?? null)
    } finally { busy.current = false; if (mounted.current) setLoading(false) }
  },[])
  useEffect(() => {
    mounted.current = true
    void load()
    const visible = () => { if (document.visibilityState==='visible') void load() }
    document.addEventListener('visibilitychange',visible)
    window.addEventListener('online',visible)
    return () => { mounted.current=false; document.removeEventListener('visibilitychange',visible); window.removeEventListener('online',visible) }
  },[load])
  const day = data?.today || twDate(Date.now()).slice(0,10)
  const access = data?.access
  const sales = data?.sales
  const traffic = data?.traffic
  const canGroup = !!me && (me.permissions.includes('all') || me.permissions.includes('group_buy.manage'))
  const groupPending = group?.campaigns.filter(c=>c.pending>0) || []
  const todos = [
    ...(access?.orders ? [
      {label:'待確認訂單', count:data?.queues?.pending, href:'/admin/orders?status='+encodeURIComponent('待確認'),icon:'orders'},
      {label:'待備貨', count:data?.queues?.confirmed, href:'/admin/orders?status='+encodeURIComponent('已確認'),icon:'bag'},
      {label:'備貨中', count:data?.queues?.packing, href:'/admin/orders?status='+encodeURIComponent('備貨中'),icon:'truck'},
    ] : []),
    ...(canGroup ? [{label:'團購待出貨',count:group?.pendingTotal,href:groupPending.length===1?`/admin/group-buy/${groupPending[0].id}/orders?status=${encodeURIComponent('待出貨')}`:'/admin/group-buy',icon:'group'}] : []),
  ]
  const actions = quick.flatMap(href => {
    const item = ADMIN_ITEMS.find(i=>i.href===href)
    return me && item && canUseAdminItem(me.permissions,item.perms) ? [item] : []
  })
  const dateLabel = day.replaceAll('-','/')
  const unavailable = !!data && ((access?.sales && !sales) || (access?.traffic && !traffic))
  return (
    <div className={`${styles.dashboard} mx-auto space-y-5 sm:space-y-6`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><p className="text-sm font-medium text-[#698074]">{dateLabel} · 台灣時間</p>
          <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#203e32] mt-1">營運總覽</h1>
          {me?.name && <p className="text-sm mt-1 text-[#657b70]">{me.name}，今天的營運情況</p>}
        </div>
        <button onClick={load} disabled={loading} className="flex gap-2 items-center px-3 py-2.5 min-h-[44px] rounded-xl border border-[#dfe8e2] bg-white text-[#426756] font-semibold text-sm disabled:opacity-60">
          <AdminIcon name="repeat" className={`h-5 w-5 ${loading?'animate-spin':''}`} />{loading?'更新中':data?data.cutoff+' 更新':'重新整理'}
        </button>
      </div>

      {(failed || unavailable) && <div role="status" className="rounded-xl border border-amber-200 bg-amber-50 text-amber-800 p-3 text-sm flex items-center gap-2">
        <AdminIcon name="warning" className="h-5 w-5 shrink-0" />{failed && data?'連線不穩，目前顯示上次取得的資料。':'部分數據暫時無法取得，請重新整理。'}
      </div>}

      {todos.length>0 && <section aria-label="待辦工作" className="rounded-2xl border border-[#dfe8e2] bg-white p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h2 className="text-lg font-bold text-[#203e32] flex items-center gap-2"><AdminIcon name="clock" className="h-5 w-5 text-[#ae772b]" />待辦工作</h2>
          <span className="text-[13px] text-[#71877b]">不限下單日期</span>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
          {todos.map(t => <Link key={t.label} href={t.href} className={`min-w-0 rounded-xl border p-3 flex flex-col gap-1 hover:border-[#a8c5b2] transition-colors ${t.count && t.count>0?'bg-[#fff8ed] border-[#efdfc5]':'bg-[#f5f8f5] border-[#e4ebe5]'}`}>
            <span className="flex items-center justify-between gap-1 text-[13px] font-semibold text-[#5b7064]">{t.label}<AdminIcon name={t.icon} className={`h-4 w-4 shrink-0 ${t.count?'text-[#aa7529]':'text-[#84998d]'}`}/></span>
            <span className="flex items-end justify-between gap-1"><span className={`text-2xl font-bold tabular-nums ${t.count?'text-[#9c6521]':'text-[#314d3f]'}`}>{t.count==null?'—':number(t.count)} <span className="text-xs font-medium">筆</span></span><AdminIcon name="right" className="h-4 w-4 text-[#70877a]" /></span>
          </Link>)}
        </div>
      </section>}

      {actions.length>0 && <section aria-label="常用功能">
        <h2 className="text-base font-bold text-[#28483a] mb-3">常用功能</h2>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 sm:gap-3">
          {actions.map(a => <Link key={a.href} href={a.href} className={`rounded-xl border min-w-0 min-h-[72px] py-3 px-2 flex flex-col sm:flex-row xl:flex-col items-center justify-center gap-2 text-center font-semibold text-[13px] leading-snug transition-colors ${a.icon==='bolt'?'bg-[#28684e] text-white border-[#28684e] hover:bg-[#20563f]':'bg-white text-[#355a48] border-[#dfe8e2] hover:bg-[#eaf3ed]'}`}>
            <AdminIcon name={a.icon} className="h-6 w-6 shrink-0" />{a.label}
          </Link>)}
        </div>
      </section>}

      {!data && loading && <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 animate-pulse" aria-label="載入營運數據">{[1,2,3,4].map(i=><div key={i} className="h-36 bg-white border border-[#dfe8e2] rounded-2xl" />)}</div>}

      {(access?.sales || access?.traffic) && <section aria-label="今日數據">
        <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
          <h2 className="font-bold text-lg text-[#203e32]">今日表現</h2>
          <p className="text-[13px] font-medium text-[#657b70]">與昨日 00:00–{data?.cutoff} 同期比較</p>
        </div>
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-2.5 sm:gap-3">
          {access.sales && <>
            <StatCard label="今日營業額" icon="money" value={sales?.today.revenue??null} previous={sales?.previous.revenue??null} full={sales?.yesterdayFull.revenue} format={formatPrice} href="/admin/reports?dateRange=today" />
            <StatCard label="今日訂單" icon="orders" value={sales?.today.orders??null} previous={sales?.previous.orders??null} full={sales?.yesterdayFull.orders} href="/admin/orders?dateRange=today" />
          </>}
          {access.traffic && <>
            <StatCard label="今日訪客" icon="visitors" value={traffic?.today.uv??null} previous={traffic?.previous.uv??null} full={traffic?.yesterdayFull.uv} href="/admin/traffic" />
            <StatCard label="今日瀏覽量" icon="eye" value={traffic?.today.pv??null} previous={traffic?.previous.pv??null} full={traffic?.yesterdayFull.pv} href="/admin/traffic" />
          </>}
        </div>
        {access.sales && <p className="text-[12px] text-[#688075] mt-2">一般商城訂單金額，不含已取消訂單；團購另列，非實際收款金額。</p>}
      </section>}

      {data && (sales || traffic) && <OverviewChart data={data} />}

      {(sales || members) && <section aria-label="本月累計" className="rounded-2xl border border-[#dfe8e2] bg-white p-4 sm:p-5">
        <h2 className="text-lg font-bold text-[#203e32] mb-3">營運累計</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-y-4 gap-x-3">
          {sales && <>
            <Link href="/admin/reports" className="min-w-0"><p className="text-[13px] text-[#657b70]">本月營業額</p><p className="text-lg font-bold text-[#275d46] break-words tabular-nums">{formatPrice(sales.month.revenue)}</p></Link>
            <Link href="/admin/orders?dateRange=month"><p className="text-[13px] text-[#657b70]">本月訂單</p><p className="text-lg font-bold text-[#275d46] tabular-nums">{number(sales.month.orders)} 筆</p></Link>
          </>}
          {members && <>
            <Link href="/admin/members"><p className="text-[13px] text-[#657b70]">今日新會員</p><p className="text-lg font-bold text-[#275d46] tabular-nums">{number(members.new_today)} 人</p><p className="text-xs text-[#657b70]">昨日同期 {number(members.new_previous)} 人</p></Link>
            <Link href="/admin/members"><p className="text-[13px] text-[#657b70]">會員總數</p><p className="text-lg font-bold text-[#275d46] tabular-nums">{number(members.total)} 人</p><p className="text-xs text-[#657b70]">本月新增 {number(members.new_month)} 人</p></Link>
          </>}
        </div>
      </section>}

      <div className={styles.ordersGrid}>
        {access?.orders && <Panel title="最新商城訂單" href="/admin/orders">
          {recent===null ? <p className="py-6 text-center text-sm text-[#71877b]">{loading?'載入中…':'暫時無法取得訂單'}</p> : recent.length===0 ? <p className="py-6 text-center text-sm text-[#71877b]">目前沒有訂單</p> :
            <ul className="divide-y divide-[#edf1ed]">{recent.map(o=><li key={o.id}><Link href={`/admin/orders/${o.id}`} className={`${styles.orderRow} py-3 hover:bg-[#f6f9f6]`}>
              <div className={styles.orderInfo}><div className={styles.orderMeta}><span className="text-[14px] font-bold text-[#29483a]">{o.customer_name}</span><span className="text-[13px] text-[#71877b] tabular-nums">{shortTime(o.created_at,day)}</span></div><p className="text-[13px] mt-0.5 text-[#71877b] tabular-nums">{o.order_no}</p></div>
              <div className={styles.orderRight}>
                <span className={`rounded-md px-2 py-1 text-[13px] font-semibold ${statusStyle[o.order_status]||'bg-gray-100 text-gray-600'}`}>{o.order_status}</span>
                {access.sales && <span className="text-sm font-bold text-[#29483a] tabular-nums">{formatPrice(o.total_amount)}</span>}
              </div>
            </Link></li>)}</ul>}
        </Panel>}
        {canGroup && (group ? (group.campaigns.length>0 || group.recent.length>0) ? <GroupBuyDashboard data={group} /> : <Panel title="團購" href="/admin/group-buy"><p className="text-sm text-[#71877b] py-4">目前沒有團購檔期</p></Panel> : <Panel title="團購" href="/admin/group-buy"><p className="text-sm text-[#71877b] py-4">{loading?'載入中…':'暫時無法取得團購資料'}</p></Panel>)}
      </div>
    </div>
  )
}
