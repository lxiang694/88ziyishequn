import { test } from 'node:test'
import assert from 'node:assert/strict'
import { overviewWindow, summarizeOverviewSales, summarizeOverviewTraffic, compareMetric } from '../lib/adminOverview'
import { activeAdminItem, filterAdminGroups, ADMIN_ITEMS } from '../lib/adminNavigation'
import { listTWDays } from '../lib/adminDateRange'

test('Taiwan midnight and month boundaries use the same elapsed time yesterday', () => {
  const w = overviewWindow(Date.parse('2026-12-01T02:30:00+08:00'))
  assert.equal(w.today, '2026-12-01')
  assert.equal(w.yesterday, '2026-11-30')
  assert.equal(w.cutoff, '02:30')
  assert.equal(new Date(w.previousCutoff).toISOString(), '2026-11-29T18:30:00.000Z')
  assert.equal(new Date(w.monthStart).toISOString(), '2026-11-30T16:00:00.000Z')
})
test('sales compare same cutoff, exclude cancelled, include yesterday full and monthly totals', () => {
  const w = overviewWindow(Date.parse('2026-12-25T14:30:00+08:00'))
  const rows = [
    { created_at: '2026-12-25T01:00:00+08:00', order_status: '已確認', total_amount: '100' },
    { created_at: '2026-12-25T12:00:00+08:00', order_status: '待確認', total_amount: 300 },
    { created_at: '2026-12-25T12:30:00+08:00', order_status: '已取消', total_amount: 999 },
    { created_at: '2026-12-24T01:00:00+08:00', order_status: '已完成', total_amount: 200 },
    { created_at: '2026-12-24T14:30:00+08:00', order_status: '已確認', total_amount: 50 },
    { created_at: '2026-12-24T20:00:00+08:00', order_status: '已確認', total_amount: 500 },
    { created_at: '2026-11-30T23:59:59.999+08:00', order_status: '已確認', total_amount: 800 },
  ]
  const s = summarizeOverviewSales(rows,w)
  assert.deepEqual(s.today,{orders:2,revenue:400})
  assert.deepEqual(s.previous,{orders:1,revenue:200})
  assert.deepEqual(s.yesterdayFull,{orders:3,revenue:750})
  assert.deepEqual(s.month,{orders:5,revenue:1150})
  assert.deepEqual(s.hourly.at(-1)?.today,s.today)
  assert.deepEqual(s.hourly.at(-1)?.previous,s.previous)
  assert.equal(s.daily.length,7)
  assert.equal(s.daily[6].date,'2026-12-25')
  assert.equal(s.daily[6].current,true)
})
test('unique visitor counts do not double count repeated visits or leak later yesterday into comparison', () => {
  const w=overviewWindow(Date.parse('2026-12-25T08:15:00+08:00'))
  const t=summarizeOverviewTraffic([
    {created_at:'2026-12-25T01:00:00+08:00',visitor_id:'a'},
    {created_at:'2026-12-25T05:00:00+08:00',visitor_id:'a'},
    {created_at:'2026-12-25T07:00:00+08:00',visitor_id:'b'},
    {created_at:'2026-12-24T07:00:00+08:00',visitor_id:'c'},
    {created_at:'2026-12-24T09:00:00+08:00',visitor_id:'d'},
  ],w)
  assert.deepEqual(t.today,{pv:3,uv:2})
  assert.deepEqual(t.previous,{pv:1,uv:1})
  assert.deepEqual(t.yesterdayFull,{pv:2,uv:2})
  assert.deepEqual(t.hourly.at(-1)?.today,t.today)
})
test('zero baseline is not division by zero', () => {
  assert.deepEqual(compareMetric(10,0), {delta:10,percent:null})
  assert.deepEqual(compareMetric(0,0), {delta:0,percent:0})
  assert.deepEqual(compareMetric(3,4), {delta:-1,percent:-25})
})
test('navigation retains unique paths, respects permissions, finds the correct nested page', () => {
  assert.equal(ADMIN_ITEMS.length, new Set(ADMIN_ITEMS.map(x=>x.href)).size)
  assert.equal(activeAdminItem('/admin/myship/labels')?.href,'/admin/myship/labels')
  assert.equal(activeAdminItem('/admin/products/7/edit')?.href,'/admin/products')
  const found=filterAdminGroups(['orders.create'],'LINE').flatMap(g=>g.items)
  assert.deepEqual(found.map(x=>x.href),['/admin/quick-order'])
  assert.equal(filterAdminGroups(['orders.create'],'流量').length,0)
  assert.ok(filterAdminGroups(['all'],'流量').length>0)
})
test('traffic date labels are local dates even when Taiwan midnight is previous UTC day', () => {
  assert.deepEqual(listTWDays('2026-12-24','2026-12-25'),['2026-12-24','2026-12-25'])
})
