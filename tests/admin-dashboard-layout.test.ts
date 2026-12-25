import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const css = readFileSync(new URL('../components/admin/dashboardLayout.module.css', import.meta.url), 'utf8')
const page = readFileSync(new URL('../app/admin/dashboard/page.tsx', import.meta.url), 'utf8')
const group = readFileSync(new URL('../components/admin/GroupBuyDashboard.tsx', import.meta.url), 'utf8')
const block = (name: string) => css.match(new RegExp('(?:^|\\n)\\.' + name + '\\s*\\{([^}]+)\\}'))?.[1] ?? ''

test('dashboard and both order panels use constrained grid tracks', () => {
  assert.match(block('dashboard'), /width:\s*100%/)
  assert.match(block('ordersGrid'), /grid-template-columns:\s*minmax\(0,\s*1fr\)/)
  assert.match(block('panel'), /max-width:\s*100%/)
  assert.match(block('orderRow'), /grid-template-columns:\s*minmax\(0,\s*1fr\) minmax\(0,\s*42%\)/)
  assert.match(block('orderRight'), /flex-direction:\s*column/)
  assert.match(block('campaignStats'), /grid-template-columns:\s*minmax\(0,\s*1fr\) minmax\(0,\s*1.5fr\) minmax\(0,\s*1fr\)/)
  assert.match(css, /data-big-text[^\n]*\.orderRow\s*\{\s*grid-template-columns:\s*minmax\(0,\s*1fr\)/)
})

test('recent order panels preserve full amounts, order numbers and campaign titles', () => {
  const recent = page.slice(page.indexOf('title="最新商城訂單"'))
  for (const source of [recent, group]) {
    assert.match(source, /styles\.orderRow/)
    assert.match(source, /styles\.orderRight/)
    assert.doesNotMatch(source, /\btruncate\b|\bline-clamp-\d|\boverflow-hidden\b/)
  }
  assert.match(recent, /\{o\.order_no\}/)
  assert.match(recent, /formatPrice\(o\.total_amount\)/)
  assert.match(group, /\{o\.campaign_title\}/)
  assert.match(group, /money\(o\.total_amount\)/)
  assert.match(group, /\{c\.title\}/)
})
