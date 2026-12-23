import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ADMIN_LOGIN_PATH, adminReturnPath, REMEMBER_SECONDS, REMEMBERED_ACCESS_SECONDS, rememberedAccessSeconds } from '../lib/adminSessionPolicy'

test('new login entry does not include the old route name', () => {
  assert.equal(ADMIN_LOGIN_PATH, '/manage-login')
  assert.equal(REMEMBER_SECONDS, 604800)
})

test('resume returns to the same protected page and preserves its query', () => {
  assert.equal(adminReturnPath('/admin/orders?status=pending'), '/admin/orders?status=pending')
  assert.equal(adminReturnPath('/admin'), '/admin')
})

test('resume rejects outside URLs, traversal, malformed paths and legacy login', () => {
  for (const path of [null, 'https://other.invalid/admin', '//other.invalid/admin',
    '/admin/../manage-login', '/admin/%2e%2e/other', '/admin\\other', '/admin/login',
    '/admin/login/child', '/administrator', '/admin/\nfoo']) {
    assert.equal(adminReturnPath(path), '/admin/dashboard', String(path))
  }
})

test('restored access cannot last beyond the remembered session', () => {
  const now = 10000000
  assert.equal(rememberedAccessSeconds(now + 7 * 86400000, now), REMEMBERED_ACCESS_SECONDS)
  assert.equal(rememberedAccessSeconds(now + 20000, now), 20)
  assert.equal(rememberedAccessSeconds(now + 999, now), 0)
  assert.equal(rememberedAccessSeconds(now - 1, now), 0)
})
