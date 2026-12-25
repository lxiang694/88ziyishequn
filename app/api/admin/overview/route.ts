import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/adminMiddleware'
import { supabaseAdmin } from '@/lib/supabase'
import { overviewWindow, summarizeOverviewSales, summarizeOverviewTraffic, type SaleRow, type ViewRow, type OverviewData } from '@/lib/adminOverview'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'
const BATCH = 1000
const MAX_ROWS = 100_000

// 逐頁讀取必要欄位，不能把 PostgREST 第一頁的資料當成總數。
async function rows<T>(table: string, columns: string, from: number, to: number): Promise<T[]> {
  const result: T[] = []
  for (let offset = 0; offset < MAX_ROWS; offset += BATCH) {
    const { data, error } = await supabaseAdmin.from(table).select(columns)
      .gte('created_at', new Date(from).toISOString()).lt('created_at', new Date(to).toISOString())
      .order('created_at', { ascending: true }).order('id', { ascending: true })
      .range(offset, offset + BATCH - 1)
    if (error) throw new Error(error.code || 'overview_query')
    const page = (data || []) as unknown as T[]
    result.push(...page)
    if (page.length < BATCH) return result
  }
  // 若超出上限，顯示無法取得，而不是呈現被截斷的錯誤數字。
  throw new Error('overview_limit')
}

async function queueCount(status: string): Promise<number | null> {
  try {
    const { count, error } = await supabaseAdmin.from('orders').select('id', { head: true, count: 'exact' }).eq('order_status', status)
    return error ? null : count
  } catch { return null }
}

export async function GET(req: NextRequest) {
  const auth = requireAdmin(req)
  if (auth instanceof NextResponse) return auth
  const { admin } = auth
  const perms = admin.permissions
  const all = perms.includes('all')
  const sales = all || perms.includes('orders.view') || admin.role_key === 'customer_service'
  const orders = all || ['orders.view','orders.status','orders.status.ship','orders.edit'].some(p => perms.includes(p))
  const access = { sales, traffic: all, orders }
  const w = overviewWindow()
  const [salesData, trafficData, queues] = await Promise.all([
    sales ? rows<SaleRow>('orders','created_at,order_status,total_amount',Math.min(w.monthStart,w.sevenStart),w.now)
      .then(r => summarizeOverviewSales(r,w)).catch(() => null) : null,
    all ? rows<ViewRow>('page_views','created_at,visitor_id',w.sevenStart,w.now)
      .then(r => summarizeOverviewTraffic(r,w)).catch(() => null) : null,
    orders ? Promise.all([queueCount('待確認'),queueCount('已確認'),queueCount('備貨中')])
      .then(([pending,confirmed,packing]) => ({ pending,confirmed,packing })) : null,
  ])
  const data: OverviewData = { asOf: new Date(w.now).toISOString(), today: w.today, yesterday: w.yesterday, cutoff: w.cutoff,
    sales: salesData, traffic: trafficData, queues, access }
  return NextResponse.json({ success: true, data }, { headers: { 'Cache-Control': 'private, no-store' } })
}
