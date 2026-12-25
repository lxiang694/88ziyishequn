import { test } from 'node:test'
import assert from 'node:assert/strict'
import { registrationPasswordError, memberNextPath, memberAuthHref } from '../lib/memberAuth.ts'

test('requires existing minimum password length', () => {
  assert.equal(registrationPasswordError('short', 'short'), '密碼至少 6 個字元')
})
test('requires confirmation', () => {
  assert.equal(registrationPasswordError('abcdef', ''), '請再次輸入密碼')
})
test('rejects nonmatching, case differences, or whitespace differences', () => {
  for (const value of ['abcdeg', 'Abcdef', 'abcdef ']) {
    assert.equal(registrationPasswordError('abcdef', value), '兩次密碼不一致，請重新確認')
  }
})
test('accepts identical passwords including special characters or spaces', () => {
  for (const value of ['abcdef', ' A1$bcd ', '測試密碼六字']) assert.equal(registrationPasswordError(value, value), null)
})
test('preserves internal destinations across login and signup', () => {
  const next = '/products/item?review=1#details'
  assert.equal(memberNextPath(next), next)
  assert.equal(memberAuthHref('/signup', next), '/signup?next=' + encodeURIComponent(next))
  assert.equal(memberAuthHref('/login', next), '/login?next=' + encodeURIComponent(next))
})
test('rejects missing, external, or ambiguous redirect destinations', () => {
  for (const next of [null, '', 'https://example.com', '//example.com', '/\\example.com', '/\t/example.com']) {
    assert.equal(memberNextPath(next), '/account')
    assert.equal(memberAuthHref('/login', next), '/login')
  }
})
