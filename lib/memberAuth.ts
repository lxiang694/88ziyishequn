/** 註冊密碼確認：保留使用者輸入的原始字元，不修改或儲存確認密碼。 */
export function registrationPasswordError(password: string, confirmation: string): string | null {
  if (password.length < 6) return '密碼至少 6 個字元'
  if (!confirmation) return '請再次輸入密碼'
  if (password !== confirmation) return '兩次密碼不一致，請重新確認'
  return null
}

/** 登入與註冊之間保留原本的站內目的地，不接受外部網址。 */
export function memberNextPath(next: string | null): string {
  if (!next || !next.startsWith('/') || next.startsWith('//') || /[\\\u0000-\u0020\u007f]/.test(next)) return '/account'
  return next
}

export function memberAuthHref(page: '/login' | '/signup', next: string | null): string {
  const destination = memberNextPath(next)
  return destination === '/account' ? page : `${page}?next=${encodeURIComponent(destination)}`
}
