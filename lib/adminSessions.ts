import { createHash, randomBytes } from 'node:crypto'
import type { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from './supabase'
import { signToken } from './auth'
import type { AdminTokenPayload } from './auth'
import {
  ADMIN_ACCESS_COOKIE, ADMIN_REFRESH_COOKIE, REMEMBER_SECONDS,
  rememberedAccessSeconds,
} from './adminSessionPolicy'

const hash = (value: string) => createHash('sha256').update(value).digest('hex')
const validSecret = (secret?: string): secret is string => !!secret && /^[a-f0-9]{64}$/.test(secret)
const cookieOptions = { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax' as const, path: '/' }
export const noStore = { 'Cache-Control': 'no-store, private' }

export function setAccessCookie(res: NextResponse, admin: AdminTokenPayload, seconds: number) {
  res.cookies.set(ADMIN_ACCESS_COOKIE, signToken(admin, seconds), { ...cookieOptions, maxAge: seconds })
}

export function setRememberCookie(res: NextResponse, secret: string, seconds = REMEMBER_SECONDS) {
  res.cookies.set(ADMIN_REFRESH_COOKIE, secret, { ...cookieOptions, maxAge: seconds })
}

export function clearSessionCookies(res: NextResponse) {
  res.cookies.set(ADMIN_ACCESS_COOKIE, '', { ...cookieOptions, maxAge: 0 })
  setRememberCookie(res, '', 0)
}

export async function revokeRememberedSession(secret?: string): Promise<boolean> {
  if (!validSecret(secret)) return true
  try {
    const { error } = await supabaseAdmin.from('admin_sessions').delete().eq('token_hash', hash(secret))
    return !error
  } catch { return false }
}

export async function issueRememberedSession(adminId: number, passwordHash: string): Promise<string | null> {
  try {
    const secret = randomBytes(32).toString('hex')
    const { error } = await supabaseAdmin.from('admin_sessions').insert({
      token_hash: hash(secret), admin_id: adminId, password_fingerprint: hash(passwordHash),
      expires_at: new Date(Date.now() + REMEMBER_SECONDS * 1000).toISOString(),
    })
    if (error) return null
    // 只清理本帳號的已到期憑證，其他裝置登入不受影響。
    await supabaseAdmin.from('admin_sessions').delete().eq('admin_id', adminId).lte('expires_at', new Date().toISOString())
    return secret
  } catch { return null }
}

type RestoreResult =
  | { status: 'ok'; admin: AdminTokenPayload; seconds: number }
  | { status: 'invalid' }
  | { status: 'temporary' }

export async function restoreRememberedSession(req: NextRequest, expectedAdminId?: number): Promise<RestoreResult> {
  const secret = req.cookies.get(ADMIN_REFRESH_COOKIE)?.value
  if (!validSecret(secret)) return { status: 'invalid' }
  try {
    const { data: session, error: sessionError } = await supabaseAdmin.from('admin_sessions')
      .select('admin_id,password_fingerprint,expires_at').eq('token_hash', hash(secret))
      .gt('expires_at', new Date().toISOString()).maybeSingle()
    if (sessionError) return { status: 'temporary' }
    if (!session || (expectedAdminId !== undefined && session.admin_id !== expectedAdminId)) return { status: 'invalid' }
    const { data: user, error: userError } = await supabaseAdmin.from('admin_users')
      .select('id,name,account,password_hash,is_active,permissions_json,admin_roles(role_key,permissions_json)')
      .eq('id', session.admin_id).eq('is_active', true).maybeSingle()
    if (userError) return { status: 'temporary' }
    if (!user || hash(user.password_hash) !== session.password_fingerprint) return { status: 'invalid' }
    const seconds = rememberedAccessSeconds(Date.parse(session.expires_at))
    if (!Number.isFinite(seconds) || seconds < 1) return { status: 'invalid' }
    const role = Array.isArray(user.admin_roles) ? user.admin_roles[0] : user.admin_roles
    const rolePerms = Array.isArray(role?.permissions_json) ? role.permissions_json : []
    const permissions = Array.isArray(user.permissions_json) && user.permissions_json.length > 0
      ? user.permissions_json : rolePerms
    return { status: 'ok', seconds, admin: { id: user.id, name: user.name, account: user.account,
      role_key: role?.role_key || '', permissions } }
  } catch { return { status: 'temporary' } }
}
