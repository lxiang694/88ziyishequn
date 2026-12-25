import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { requireSuperAdmin } from '@/lib/adminMiddleware'
import { getTWDateRange } from '@/lib/adminDateRange'
import { overviewWindow } from '@/lib/adminOverview'

export const runtime = 'nodejs'

const PER_PAGE = 1000
const MAX_PAGES = 50 // 安全上限（最多 5 萬名會員）

/**
 * 會員清單 — 來源為 Supabase Auth（auth.users）+ user_profiles。
 * 僅限超級管理員。
 */
export async function GET(req: NextRequest) {
  const auth = requireSuperAdmin(req)
  if (auth instanceof NextResponse) return auth

  // 1. 逐頁抓取所有註冊會員
  // listUsers 每頁回傳數量有服務端上限，必須一直翻頁直到「回傳空頁」才停止；
  // 以 id 去重，避免服務端忽略 page 參數時重複累加。
  const userById = new Map<string, any>()
  for (let page = 1; page <= MAX_PAGES; page++) {
    const { data, error } = await supabaseAdmin.auth.admin.listUsers({ page, perPage: PER_PAGE })
    if (error) return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    const users = data?.users || []
    if (users.length === 0) break
    const before = userById.size
    for (const u of users) userById.set(u.id, u)
    // 沒有任何新使用者被加入 → 已到底或服務端重複回傳同一頁，停止
    if (userById.size === before) break
  }
  const authUsers = Array.from(userById.values())

  // 儀表板只需要彙總數字，不讀取或傳回會員的個人資料與訂單。
  if (req.nextUrl.searchParams.get('summary') === '1') {
    const w = overviewWindow()
    const created = authUsers.map(u => Date.parse(u.created_at))
    const n = (start: number, end: number) => created.filter(t => t >= start && t < end).length
    return NextResponse.json({ success: true, data: { summary: {
      total: authUsers.length, new_today: n(w.todayStart, w.now),
      new_previous: n(w.yesterdayStart, w.previousCutoff), new_month: n(w.monthStart, w.now),
    } } }, { headers: { 'Cache-Control': 'private, no-store' } })
  }

  // 2. 取 user_profiles（姓名 / 手機等）
  const profileMap = new Map<string, any>()
  const { data: profiles } = await supabaseAdmin
    .from('user_profiles')
    .select('id, name, phone, line_id, created_at')
  for (const p of profiles || []) profileMap.set(p.id, p)

  // 3. 統計每位會員的訂單數
  //
  // 必須跟 /api/account/orders 用**同一套規則**，否則後台顯示的數字
  // 和會員自己在「我的訂單」看到的會對不起來：
  //   a) user_id 等於這位會員的訂單
  //   b) 尚未歸屬（user_id is null）且收件人手機等於會員手機的訪客單
  //      —— 這是入會前下的單，會員本人也看得到
  //
  // 只算 (a) 會低估：orders.user_id 的外鍵一度指向不存在的 app_users，
  // 那段期間所有連結都以 23503 失敗，訂單全部停在 user_id is null。
  // 詳見 migrations/fix_orders_user_id_fkey.sql。
  const orderCount = new Map<string, number>()
  const guestByPhone = new Map<string, number>()

  const { data: orderRows } = await supabaseAdmin
    .from('orders')
    .select('user_id, phone')

  for (const o of orderRows || []) {
    if (o.user_id) {
      orderCount.set(o.user_id, (orderCount.get(o.user_id) || 0) + 1)
    } else if (o.phone) {
      guestByPhone.set(o.phone, (guestByPhone.get(o.phone) || 0) + 1)
    }
  }

  // 4. 組合會員資料
  const members = authUsers.map(u => {
    const prof = profileMap.get(u.id) || {}
    const phone = prof.phone || u.user_metadata?.phone || ''
    const linked = orderCount.get(u.id) || 0
    const guest = phone ? (guestByPhone.get(phone) || 0) : 0
    return {
      id: u.id,
      email: u.email || '',
      name: prof.name || u.user_metadata?.name || '',
      phone,
      line_id: prof.line_id || '',
      created_at: u.created_at,
      last_sign_in_at: u.last_sign_in_at || null,
      email_confirmed: !!(u.email_confirmed_at || u.confirmed_at),
      order_count: linked + guest,
      // 分開回傳，後台才看得出「有幾筆是還沒正式歸屬的舊訪客單」
      linked_order_count: linked,
      guest_order_count: guest,
    }
  }).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())

  // 5. 統計卡片：總數、今日新增、本月新增
  const todayRange = getTWDateRange('today')
  const monthRange = getTWDateRange('month')
  const inRange = (d: string, r: { start: string; end: string }) => d >= r.start && d <= r.end
  const newToday = members.filter(m => inRange(m.created_at, todayRange)).length
  const newMonth = members.filter(m => inRange(m.created_at, monthRange)).length

  return NextResponse.json({
    success: true,
    data: {
      summary: {
        total: members.length,
        new_today: newToday,
        new_month: newMonth,
        verified: members.filter(m => m.email_confirmed).length,
      },
      members,
    },
  })
}

