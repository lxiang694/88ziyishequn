import { NextRequest, NextResponse } from 'next/server'
import { getAdminFromRequest } from '@/lib/auth'
import { ADMIN_REFRESH_COOKIE, RENEW_WINDOW_SECONDS } from '@/lib/adminSessionPolicy'
import { clearSessionCookies, restoreRememberedSession, revokeRememberedSession, setAccessCookie, noStore } from '@/lib/adminSessions'

export const dynamic = 'force-dynamic'

// 只在需要時向資料庫續期；網路或資料庫暫時失敗不等於登出。
export async function GET(req: NextRequest) {
  const admin = getAdminFromRequest(req)
  const remembered = req.cookies.get(ADMIN_REFRESH_COOKIE)?.value
  if (admin && (!remembered || admin.exp - Date.now() / 1000 > RENEW_WINDOW_SECONDS)) {
    return NextResponse.json({ success: true, data: admin }, { headers: noStore })
  }
  if (remembered) {
    const restored = await restoreRememberedSession(req, admin?.id)
    if (restored.status === 'ok') {
      const res = NextResponse.json({ success: true, data: restored.admin }, { headers: noStore })
      setAccessCookie(res, restored.admin, restored.seconds)
      return res
    }
    if (restored.status === 'temporary') {
      if (admin) return NextResponse.json({ success: true, data: admin }, { headers: noStore })
      return NextResponse.json({ success: false, error: '連線暫時失敗，請稍後重試' }, { status: 503, headers: noStore })
    }
  }
  const res = NextResponse.json({ success: false, error: '未登入' }, { status: 401, headers: noStore })
  clearSessionCookies(res)
  return res
}

export async function DELETE(req: NextRequest) {
  if (!await revokeRememberedSession(req.cookies.get(ADMIN_REFRESH_COOKIE)?.value)) {
    return NextResponse.json({ success: false, error: '暫時無法登出，請重試' }, { status: 503, headers: noStore })
  }
  const res = NextResponse.json({ success: true, message: '已登出' }, { headers: noStore })
  clearSessionCookies(res)
  return res
}
