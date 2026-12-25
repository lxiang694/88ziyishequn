// 所有區間都以台灣時間為準；迄點採半開區間，避免漏掉毫秒或重複計數。
const HOUR = 3_600_000
const DAY = HOUR * 24
const TW_OFFSET = HOUR * 8
export type SaleTotals = { orders: number; revenue: number }
export type TrafficTotals = { pv: number; uv: number }
export type SaleRow = { created_at: string; order_status: string | null; total_amount: number | string | null }
export type ViewRow = { created_at: string; visitor_id: string | null }
export type Series<T> = {
  today: T
  previous: T
  yesterdayFull: T
  hourly: { label: string; today: T; previous: T }[]
  daily: { date: string; current: boolean; value: T }[]
}
export type SalesOverview = Series<SaleTotals> & { month: SaleTotals }
export type OverviewData = {
  asOf: string
  today: string
  yesterday: string
  cutoff: string
  sales: SalesOverview | null
  traffic: Series<TrafficTotals> | null
  queues: { pending: number | null; confirmed: number | null; packing: number | null } | null
  access: { sales: boolean; traffic: boolean; orders: boolean }
}
const isoDay = (ms: number) => new Date(ms + TW_OFFSET).toISOString().slice(0, 10)
const hourLabel = (ms: number) => new Date(ms + TW_OFFSET).toISOString().slice(11, 16)
export function overviewWindow(now = Date.now()) {
  const today = isoDay(now)
  const todayStart = Date.parse(today + 'T00:00:00+08:00')
  const yesterdayStart = todayStart - DAY
  const sevenStart = todayStart - 6 * DAY
  const monthStart = Date.parse(today.slice(0, 7) + '-01T00:00:00+08:00')
  const yesterday = isoDay(yesterdayStart)
  const previousCutoff = now - DAY
  const cutoffs: number[] = []
  for (let t = todayStart + 4 * HOUR; t < now; t += 4 * HOUR) cutoffs.push(t)
  cutoffs.push(now)
  return { now, today, yesterday, todayStart, yesterdayStart, previousCutoff, sevenStart, monthStart,
    cutoff: hourLabel(now), cutoffs, days: Array.from({ length: 7 }, (_, i) => sevenStart + i * DAY) }
}

type TimeWindow = ReturnType<typeof overviewWindow>
type Timed = { time: number }
function bucketSeries<T extends Timed, Totals>(rows: T[], w: TimeWindow, totals: (rows: T[]) => Totals): Series<Totals> {
  const todayRows = rows.filter(r => r.time >= w.todayStart && r.time < w.now)
  const yesterdayRows = rows.filter(r => r.time >= w.yesterdayStart && r.time < w.todayStart)
  return {
    today: totals(todayRows),
    previous: totals(yesterdayRows.filter(r => r.time < w.previousCutoff)),
    yesterdayFull: totals(yesterdayRows),
    hourly: w.cutoffs.map(cut => ({
      label: hourLabel(cut),
      today: totals(todayRows.filter(r => r.time < cut)),
      previous: totals(yesterdayRows.filter(r => r.time < cut - DAY)),
    })),
    daily: w.days.map(start => ({
      date: isoDay(start),
      current: start === w.todayStart,
      value: totals(rows.filter(r => r.time >= start && r.time < Math.min(start + DAY, w.now))),
    })),
  }
}

export function summarizeOverviewSales(input: SaleRow[], w: TimeWindow): SalesOverview {
  const rows = input.filter(r => r.order_status !== '已取消' && r.order_status !== null)
    .map(r => ({ time: Date.parse(r.created_at), amount: Number(r.total_amount) || 0 }))
    .filter(r => Number.isFinite(r.time) && r.time < w.now)
  const totals = (list: typeof rows) => ({
    orders: list.length,
    revenue: Math.round(list.reduce((sum, r) => sum + r.amount, 0) * 100) / 100,
  })
  return { ...bucketSeries(rows, w, totals), month: totals(rows.filter(r => r.time >= w.monthStart)) }
}

export function summarizeOverviewTraffic(input: ViewRow[], w: TimeWindow): Series<TrafficTotals> {
  const rows = input.map(r => ({ time: Date.parse(r.created_at), visitor: r.visitor_id }))
    .filter(r => Number.isFinite(r.time) && r.time < w.now)
  return bucketSeries(rows, w, list => ({ pv: list.length, uv: new Set(list.map(r => r.visitor).filter(Boolean)).size }))
}

export function compareMetric(current: number, previous: number) {
  const delta = Math.round((current - previous) * 100) / 100
  return { delta, percent: previous === 0 ? (current === 0 ? 0 : null) : Math.round(delta / previous * 1000) / 10 }
}
