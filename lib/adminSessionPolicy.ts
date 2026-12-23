export const ADMIN_LOGIN_PATH = '/manage-login'
export const ADMIN_ACCESS_COOKIE = 'admin_token'
export const ADMIN_REFRESH_COOKIE = 'admin_session'
export const STANDARD_ACCESS_SECONDS = 8 * 60 * 60
export const REMEMBERED_ACCESS_SECONDS = 60 * 60
export const REMEMBER_SECONDS = 7 * 24 * 60 * 60
export const RENEW_WINDOW_SECONDS = 15 * 60

// 只允許回到站內受保護的後台頁面，避免外部網址轉址。
export function adminReturnPath(input: string | null): string {
  const fallback = '/admin/dashboard'
  if (!input || !/^\/admin(?:\/|$|\?)/.test(input) || /[\\\r\n]/.test(input)) return fallback
  try {
    const url = new URL(input, 'https://local.invalid')
    if (url.origin !== 'https://local.invalid' || !/^\/admin(?:\/|$)/.test(url.pathname) ||
      url.pathname === '/admin/login' || url.pathname.startsWith('/admin/login/')) return fallback
    return url.pathname + url.search
  } catch { return fallback }
}

export function rememberedAccessSeconds(expiresAt: number, now = Date.now()): number {
  return Math.max(0, Math.min(REMEMBERED_ACCESS_SECONDS, Math.floor((expiresAt - now) / 1000)))
}
