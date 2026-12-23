import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { supabaseAdmin } from '@/lib/supabase'
import { ADMIN_REFRESH_COOKIE, STANDARD_ACCESS_SECONDS, REMEMBERED_ACCESS_SECONDS } from '@/lib/adminSessionPolicy'
import { issueRememberedSession, revokeRememberedSession, setAccessCookie, setRememberCookie, noStore } from '@/lib/adminSessions'
import { writeAuditLog } from '@/lib/audit'
import { isLocked, lockedMessage, LOCK_MINUTES, MAX_FAILED_LOGINS, WRONG_PASSWORD_MESSAGE } from '@/lib/adminLoginLock'

export async function POST(req: NextRequest) {
  try {
    const { account, password, remember } = await req.json()
    if (!account || !password) {
      return NextResponse.json({ success: false, error: '請輸入帳號與密碼' }, { status: 400 })
    }

    const { data: user, error } = await supabaseAdmin
      .from('admin_users')
      .select('*, admin_roles(role_name, role_key, permissions_json)')
      .eq('account', account)
      .eq('is_active', true)
      .single()

    if (error || !user) {
      return NextResponse.json({ success: false, error: WRONG_PASSWORD_MESSAGE }, { status: 401 })
    }

    // 鎖定中：連密碼都不比對，猜對了也進不來
    if (isLocked(user.locked_until)) {
      return NextResponse.json({ success: false, error: lockedMessage(user.locked_until) }, { status: 423 })
    }

    const valid = await bcrypt.compare(password, user.password_hash)
    if (!valid) {
      // 記一次錯誤；到第 3 次資料庫會設定鎖定時間。
      // 遷移還沒執行（沒有這個函式）時忽略，照常回「帳號或密碼錯誤」。
      const { data: fail, error: failErr } = await supabaseAdmin.rpc('admin_login_failed', {
        p_account: user.account, p_max: MAX_FAILED_LOGINS, p_minutes: LOCK_MINUTES,
      })
      if (failErr) console.error('[admin login] 無法記錄登入失敗（若尚未執行 admin_login_lockout.sql 屬預期）', failErr.code)
      const lockedUntil = Array.isArray(fail) ? fail[0]?.locked_until : null
      if (isLocked(lockedUntil)) {
        await writeAuditLog(req, { id: user.id, name: user.name, account: user.account, role_key: '', permissions: [] },
          'admin.login_locked', `連續輸錯 ${MAX_FAILED_LOGINS} 次，鎖定 ${LOCK_MINUTES} 分鐘`)
        return NextResponse.json({ success: false, error: lockedMessage(lockedUntil) }, { status: 423 })
      }
      return NextResponse.json({ success: false, error: WRONG_PASSWORD_MESSAGE }, { status: 401 })
    }

    // 登入成功：錯誤次數歸零
    if (user.failed_login_count || user.locked_until) {
      await supabaseAdmin.from('admin_users').update({ failed_login_count: 0, locked_until: null }).eq('id', user.id)
    }

    // 帳號自訂權限優先；未設定則沿用角色預設權限
    const rolePerms: string[] = user.admin_roles?.permissions_json || []
    const accountPerms = user.permissions_json
    const permissions: string[] = Array.isArray(accountPerms) && accountPerms.length > 0 ? accountPerms : rolePerms
    const role_key = user.admin_roles?.role_key || ''
    const role_name = user.admin_roles?.role_name || ''

    const admin = { id: user.id, name: user.name, account: user.account, role_key, permissions }
    const previous = req.cookies.get(ADMIN_REFRESH_COOKIE)?.value
    if (!await revokeRememberedSession(previous)) {
      return NextResponse.json({ success: false, error: '暫時無法更新登入裝置，請稍後再試' }, { status: 503, headers: noStore })
    }
    const secret = remember === true ? await issueRememberedSession(user.id, user.password_hash) : null
    const res = NextResponse.json({
      success: true, remembered: !!secret,
      data: { ...admin, role_name },
    }, { headers: noStore })

    setAccessCookie(res, admin, secret ? REMEMBERED_ACCESS_SECONDS : STANDARD_ACCESS_SECONDS)
    setRememberCookie(res, secret || '', secret ? undefined : 0)

    return res
  } catch (err) {
    console.error('[admin login]', err instanceof Error ? err.message : err)
    // 金鑰沒設定時直接講清楚該怎麼修（說出「沒設定」不會讓人能偽造登入：沒有金鑰就不發憑證）
    if (err instanceof Error && err.message.startsWith('JWT_SECRET')) {
      return NextResponse.json({ success: false, error: '網站尚未設定 JWT_SECRET：請到 Vercel → Settings → Environment Variables 新增（至少 16 個字元的隨機字串）後重新部署' }, { status: 500 })
    }
    return NextResponse.json({ success: false, error: '登入失敗，請稍後再試' }, { status: 500 })
  }
}

