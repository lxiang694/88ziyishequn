import { NextRequest, NextResponse } from 'next/server'
import { getAdminFromRequest } from '@/lib/auth'
import { ADMIN_LOGIN_PATH, adminReturnPath } from '@/lib/adminSessionPolicy'
import { clearSessionCookies, restoreRememberedSession, setAccessCookie, noStore } from '@/lib/adminSessions'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const next = adminReturnPath(req.nextUrl.searchParams.get('next'))
  if (getAdminFromRequest(req)) return NextResponse.redirect(new URL(next, req.url), { headers: noStore })
  const restored = await restoreRememberedSession(req)
  if (restored.status === 'ok') {
    const res = NextResponse.redirect(new URL(next, req.url), { headers: noStore })
    setAccessCookie(res, restored.admin, restored.seconds)
    return res
  }
  // 暫時連線失敗時保留裝置憑證，登入頁提供重試。
  if (restored.status === 'temporary') {
    return NextResponse.redirect(new URL(ADMIN_LOGIN_PATH + '?retry=1', req.url), { headers: noStore })
  }
  const res = NextResponse.redirect(new URL(ADMIN_LOGIN_PATH, req.url), { headers: noStore })
  clearSessionCookies(res)
  return res
}
