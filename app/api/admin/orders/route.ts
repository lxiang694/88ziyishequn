import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { requireAdmin } from '@/lib/adminMiddleware'
import {
  sanitizeOrderSearch, shouldApplyDateFilter, isDateFilterOverridden,
  productKeywordTerms, productKeywordFilters,
} from '@/lib/adminOrderSearch'

function twDayToUTC(dateStr: string, isEnd: boolean): string {
  const time = isEnd ? 'T23:59:59' : 'T00:00:00'
  return new Date(dateStr + time + '+08:00').toISOString()
}

function getTWToday(): string {
  const nowTW = new Date(Date.now() + 8 * 60 * 60 * 1000)
  return nowTW.toISOString().slice(0, 10)
}

export async function GET(req: NextRequest) {
  const auth = requireAdmin(req)
  if (auth instanceof NextResponse) return auth

  const { searchParams } = new URL(req.url)
  // 使用者輸入會被組進 PostgREST 的 or() 語法，逗號與括號會破壞結構，
  // % 與 _ 是 LIKE 萬用字元 —— 輸入一個 % 就會撈出全部訂單
  const search = sanitizeOrderSearch(searchParams.get('search'))
  const status = searchParams.get('status') || ''
  const dateRange = searchParams.get('dateRange') || ''
  const startDate = searchParams.get('startDate') || ''
  const endDate = searchParams.get('endDate') || ''
  const page = parseInt(searchParams.get('page') || '1')
  const limit = parseInt(searchParams.get('limit') || '20')
  const offset = (page - 1) * limit

  const productTerms = productKeywordTerms(searchParams.get('product'))

  // 賣貨便成功單號儲存在 myship_transfers，不在 orders 欄位。
  // 只在輸入 CM 單號時跨表搜尋，避免一般姓名／手機搜尋多做全表比對。
  let myshipOrderIds: number[] = []
  if (/^CM[0-9]*$/i.test(search)) {
    const { data: transfers, error: transferSearchError } = await supabaseAdmin
      .from('myship_transfers')
      .select('order_id')
      .eq('status', 'confirmed')
      .ilike('external_order_no', `%${search}%`)
      .not('order_id', 'is', null)
      .limit(1000)
    if (transferSearchError) {
      return NextResponse.json({ success: false, error: transferSearchError.message }, { status: 500 })
    }
    myshipOrderIds = Array.from(new Set((transfers || []).map(t => t.order_id).filter((id): id is number => typeof id === 'number')))
  }

  const todayTW = getTWToday()

  // 有商品關鍵字時用 !inner 嵌入商品明細：下面對 order_items 的條件會連帶
  // 篩掉沒有符合商品的訂單，count 也只算符合的訂單。嵌入回來的明細只剩
  // 比對到的那幾項，畫面拿來顯示「為什麼這筆會出現」。
  const columns = 'id, order_no, customer_name, phone, store_name, order_status, items_count, total_amount, created_at'
  let query = supabaseAdmin
    .from('orders')
    .select(productTerms.length
      ? `${columns}, order_items!inner(product_name_snapshot, variant_name_snapshot, quantity)`
      : columns, { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)

  if (search) {
    const clauses = [`order_no.ilike.%${search}%`, `customer_name.ilike.%${search}%`, `phone.ilike.%${search}%`]
    if (myshipOrderIds.length) clauses.push(`id.in.(${myshipOrderIds.join(',')})`)
    query = query.or(clauses.join(','))
  }
  if (status) query = query.eq('order_status', status)
  for (const filter of productKeywordFilters(productTerms)) {
    query = query.or(filter, { referencedTable: 'order_items' })
  }

  // 搜尋訂單號／姓名／手機時不套用期間篩選 —— 那是「找特定一筆」，
  // 不是瀏覽某個期間。從儀表板「本月訂單」進來時 dateRange=month 會留著，
  // 以前會導致搜舊訂單永遠找不到，而畫面上沒有任何提示。
  const applyDate = shouldApplyDateFilter(search, dateRange)

  if (!applyDate) {
    // 不加任何日期條件
  } else if (dateRange === 'today') {
    query = query.gte('created_at', twDayToUTC(todayTW, false)).lte('created_at', twDayToUTC(todayTW, true))
  } else if (dateRange === 'yesterday') {
    const yd = new Date(Date.now() + 8 * 60 * 60 * 1000)
    yd.setDate(yd.getDate() - 1)
    const ydStr = yd.toISOString().slice(0, 10)
    query = query.gte('created_at', twDayToUTC(ydStr, false)).lte('created_at', twDayToUTC(ydStr, true))
  } else if (dateRange === '3days') {
    const d3 = new Date(Date.now() + 8 * 60 * 60 * 1000)
    d3.setDate(d3.getDate() - 2)
    query = query.gte('created_at', twDayToUTC(d3.toISOString().slice(0, 10), false))
  } else if (dateRange === 'month') {
    query = query.gte('created_at', twDayToUTC(todayTW.slice(0, 7) + '-01', false))
  } else if (dateRange === 'custom' && startDate && endDate) {
    query = query.gte('created_at', twDayToUTC(startDate, false)).lte('created_at', twDayToUTC(endDate, true))
  }

  const { data, error, count } = await query
  if (error) return NextResponse.json({ success: false, error: error.message }, { status: 500 })

  const dateFilterOverridden = isDateFilterOverridden(search, dateRange)

  const rows: any[] = data || []

  // 一筆網站訂單可能拆成不同賣場的多筆轉單，必須回傳陣列，不能只取第一筆。
  const myshipByOrder = new Map<number, any[]>()
  if (rows.length) {
    const { data: transfers, error: myshipError } = await supabaseAdmin
      .from('myship_transfers')
      .select('order_id, marketplace_id, part_no, part_count, status, external_order_no, confirmed_at')
      .in('order_id', rows.map(r => r.id))
      .in('status', ['exported', 'confirmed'])
      .order('part_no', { ascending: true })
    if (myshipError) return NextResponse.json({ success: false, error: myshipError.message }, { status: 500 })
    for (const transfer of transfers || []) {
      if (transfer.order_id == null) continue
      const list = myshipByOrder.get(transfer.order_id) || []
      list.push(transfer)
      myshipByOrder.set(transfer.order_id, list)
    }
  }

  // 以手機號為客戶識別，算出「這筆是該客戶第幾次購買」與「累計購買次數」（不計已取消）
  const phones = Array.from(new Set(rows.map((r: any) => r.phone).filter(Boolean)))
  const seqByOrderId: Record<string, number> = {}
  const totalByPhone: Record<string, number> = {}
  if (phones.length > 0) {
    const { data: history } = await supabaseAdmin
      .from('orders')
      .select('id, phone, created_at')
      .in('phone', phones)
      .neq('order_status', '已取消')
      .order('created_at', { ascending: true })
    for (const o of history || []) {
      const p = (o as any).phone
      totalByPhone[p] = (totalByPhone[p] || 0) + 1
      seqByOrderId[(o as any).id] = totalByPhone[p]
    }
  }

  const withSeq = rows.map(({ order_items, ...r }: any) => ({
    ...r,
    matched_items: order_items ?? null,               // 商品關鍵字比對到的明細（沒用商品篩選時為 null）
    myship_transfers: myshipByOrder.get(r.id) || [],   // 對應的全部有效賣貨便轉單
    purchase_seq: seqByOrderId[r.id] ?? null,        // 這筆是第幾次購買（已取消的訂單為 null）
    customer_orders: totalByPhone[r.phone] ?? 0,      // 該客戶累計購買次數
  }))

  return NextResponse.json({
    success: true, data: withSeq, total: count || 0, page, limit,
    // 讓畫面能提示「搜尋時已忽略期間篩選」，避免使用者以為篩選還在作用
    date_filter_overridden: dateFilterOverridden,
  })
}
