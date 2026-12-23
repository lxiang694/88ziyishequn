import { NextRequest, NextResponse } from 'next/server'
import { ADMIN_ACCESS_COOKIE, ADMIN_REFRESH_COOKIE, ADMIN_LOGIN_PATH, adminReturnPath } from './lib/adminSessionPolicy'

// Edge 僅檢查是否需要續期，真正的身分與簽章驗證由伺服器 API 完成。
function notExpired(token?: string): boolean {
  if (!token) return false
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return false
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')))
    return typeof payload.exp === 'number' && Number.isFinite(payload.exp) && payload.exp > Date.now() / 1000
  } catch { return false }
}

export function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl
  const redirect = (path: string) => NextResponse.redirect(new URL(path, req.url), { headers: { 'Cache-Control': 'no-store' } })
  if (pathname === '/admin/login' || pathname.startsWith('/admin/login/')) return redirect(ADMIN_LOGIN_PATH)
  const token = req.cookies.get(ADMIN_ACCESS_COOKIE)?.value
  const remembered = req.cookies.get(ADMIN_REFRESH_COOKIE)?.value
  const resume = (next: string) => redirect('/api/admin/auth/resume?next=' + encodeURIComponent(adminReturnPath(next)))
  if (pathname === ADMIN_LOGIN_PATH) {
    if (req.nextUrl.searchParams.has('retry')) return NextResponse.next()
    if (notExpired(token)) return redirect('/admin/dashboard')
    if (remembered) return resume('/admin/dashboard')
    return NextResponse.next()
  }
  if (notExpired(token)) return NextResponse.next()
  if (remembered) return resume(pathname + search)
  const res = redirect(ADMIN_LOGIN_PATH)
  res.cookies.set(ADMIN_ACCESS_COOKIE, '', { httpOnly: true, maxAge: 0, path: '/' })
  return res
}

export const config = { matcher: ['/admin/:path*', '/manage-login'] }
