'use client'

import Link from 'next/link'
import { formatTwDateTime, PHASE_LABEL, SHIPPING_SHORT, type Phase, type ShippingMethod } from '@/lib/groupBuy/domain'
import type { DashCampaign } from '@/lib/groupBuy/dashboard'
import AdminIcon from '@/components/admin/AdminIcon'
import styles from '@/components/admin/dashboardLayout.module.css'

type Recent = {
  id: number; order_no: string; campaign_id: number; campaign_title: string; customer_name: string
  total_amount: number; status: string; shipping_method: ShippingMethod; created_at: string
}
export type GroupBuySummary = { campaigns: DashCampaign[]; pendingTotal: number; todayTotal: number; recent: Recent[] }

const money = (n: number) => `NT$${n.toLocaleString('zh-TW')}`
const PHASE_STYLE: Record<Phase, string> = {
  open: 'bg-red-100 text-red-700', upcoming: 'bg-amber-100 text-amber-800',
  closed: 'bg-slate-200 text-slate-700', draft: 'bg-gray-100 text-gray-600',
}
const STATUS_STYLE: Record<string, string> = {
  待出貨: 'bg-amber-100 text-amber-800', 已出貨: 'bg-blue-100 text-blue-800', 已完成: 'bg-green-100 text-green-800', 已取消: 'bg-gray-200 text-gray-600',
}
const ordersUrl = (campaignId: number, query = '') => `/admin/group-buy/${campaignId}/orders${query}`
const hm = (iso: string) => {
  const d = new Date(new Date(iso).getTime() + 8 * 3600_000).toISOString()
  return `${Number(d.slice(5, 7))}/${Number(d.slice(8, 10))} ${d.slice(11, 16)}`
}

/**
 * 儀表板的團購區（資料由儀表板一起載入）：
 * 每一檔一列（訂單、金額、待出貨，點了進訂單與叫貨），下面是最新團購訂單。
 * 待出貨提醒放在儀表板最上方的「待辦」。
 */
export default function GroupBuyDashboard({ data }: { data: GroupBuySummary }) {
  return (
    <section aria-label="團購" className={`${styles.panel} rounded-2xl bg-white border border-[#dfe8e2] p-4 sm:p-5`}>
      <div className={`${styles.panelHead} mb-3`}>
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <h2 className="text-lg font-bold text-[#203e32]">團購</h2>
          {data.todayTotal > 0 && <span className="rounded-full bg-green-50 px-2 py-0.5 text-[13px] font-semibold text-green-700">今日 +{data.todayTotal}</span>}
        </div>
        <Link href="/admin/group-buy" className="text-sm font-semibold text-[#2d7255] flex items-center gap-1 shrink-0">團購管理<AdminIcon name="right" className="h-4 w-4 shrink-0" /></Link>
      </div>

      {/* 檔期：一列一檔，整列可點 */}
      {data.campaigns.length > 0 && (
        <ul className="space-y-2">
          {data.campaigns.map(c => (
            <li key={c.id}>
              <Link href={ordersUrl(c.id)}
                className="block min-w-0 rounded-xl border border-[#e4ebe5] bg-[#f6f9f6] px-3 py-3 transition-colors hover:border-green-300">
                <div className="min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className={`rounded-full px-2 py-0.5 text-[13px] font-bold ${PHASE_STYLE[c.phase]}`}>{PHASE_LABEL[c.phase]}</span>
                    <AdminIcon name="right" className="h-4 w-4 shrink-0 text-[#2d7255]" />
                  </div>
                  <p className="font-bold leading-snug text-[#203e32]">{c.title}</p>
                  <p className="mt-1 text-[13px] text-[#657b70]">
                    {c.phase === 'upcoming' ? `${formatTwDateTime(c.starts_at)} 開團` : `${formatTwDateTime(c.ends_at)} 截單`}
                  </p>
                </div>
                <div className={`${styles.campaignStats} mt-3 border-t border-[#e4ebe5] pt-2.5`}>
                  <div><p className="text-[13px] text-[#657b70]">訂單</p><p className="font-bold text-[#29483a] tabular-nums">{c.orders}</p></div>
                  <div><p className="text-[13px] text-[#657b70]">金額</p><p className="font-bold text-[#29483a] tabular-nums">{money(c.revenue)}</p></div>
                  <div><p className="text-[13px] text-[#657b70]">待出貨</p><p className={`font-bold tabular-nums ${c.pending ? 'text-amber-700' : 'text-[#657b70]'}`}>{c.pending}</p></div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {/* 最新團購訂單：點了打開那一檔的訂單頁並搜尋這筆 */}
      {data.recent.length > 0 && (
        <>
          <h3 className="mb-1 mt-5 text-sm font-bold text-[#526d60]">最新團購訂單</h3>
          <ul className="divide-y divide-[#edf1ed]">
            {data.recent.map(o => (
              <li key={o.id}>
                <Link href={ordersUrl(o.campaign_id, `?q=${encodeURIComponent(o.order_no)}`)}
                  className={`${styles.orderRow} py-3 transition-colors hover:bg-[#f6f9f6]`}>
                  <div className={styles.orderInfo}>
                    <div className={styles.orderMeta}><span className="text-[14px] font-bold text-[#29483a]">{o.customer_name}</span><span className="text-[13px] text-[#71877b]">{SHIPPING_SHORT[o.shipping_method] || ''}</span></div>
                    <p className="text-[13px] text-[#71877b] tabular-nums">{hm(o.created_at)}</p>
                    <p className="text-[13px] text-[#657b70] leading-snug mt-0.5">{o.campaign_title}</p>
                  </div>
                  <div className={styles.orderRight}>
                    <span className={`rounded-md px-2 py-1 text-[13px] font-semibold ${STATUS_STYLE[o.status] || 'bg-gray-100 text-gray-600'}`}>{o.status}</span>
                    <span className="text-sm font-bold text-[#29483a] tabular-nums">{money(o.total_amount)}</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}

