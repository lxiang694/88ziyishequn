export type SearchRow = {
  day: string | null; term: string | null
  hits: number | null; misses: number | null; users: number | null
  visits: number | null; hot: number | null; lost: number | null
}
export type SearchRule = { term: string; products: number[]; state: string }
export type SearchSource = 'all' | 'typed' | 'hot'
export type SearchPeriod = { lo: string; hi: string }
export type SearchComparison = SearchPeriod & { summary: SearchRow | null; recordedDays: number; available: boolean }
export type SearchReport = { rows: SearchRow[]; rules: SearchRule[]; catalog: { id: number; product_name: string }[]; comparison: SearchComparison | null }
const DAY = 86400000
export const twDay = (ago = 0, now = Date.now()) => new Date(now + 28800000 - ago * DAY).toISOString().slice(0, 10)
export function validDay(s: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0,10) === s
}
export const daysInPeriod = (p: SearchPeriod) => (Date.parse(p.hi) - Date.parse(p.lo)) / DAY + 1
export function validPeriod(p: SearchPeriod, now = Date.now()) {
  return validDay(p.lo) && validDay(p.hi) && p.hi <= twDay(0, now) && daysInPeriod(p) >= 1 && daysInPeriod(p) <= 90
}
export function previousPeriod(p: SearchPeriod, now = Date.now()): SearchPeriod | null {
  if (!validPeriod(p, now)) return null
  const from = Date.parse(p.lo)
  const prev = { lo: new Date(from - daysInPeriod(p) * DAY).toISOString().slice(0,10), hi: new Date(from - DAY).toISOString().slice(0,10) }
  // Do not compare a date range against an earlier range outside retention.
  return prev.lo < twDay(89, now) ? null : prev
}
export const n = (v: number | null | undefined) => Number.isFinite(Number(v)) ? Math.max(0, Number(v)) : 0
export const fmt = (v: number | null | undefined) => n(v).toLocaleString('zh-TW')
export const ratio = (a: number | null | undefined, b: number | null | undefined) => n(b) ? n(a) * 100 / n(b) : null
export const percent = (a: number | null | undefined, b: number | null | undefined) => {
  const p = ratio(a,b)
  return p === null ? '—' : p.toFixed(1) + '%'
}
export const summaryOf = (rows: SearchRow[]) => rows.find(r => r.day === null && r.term === null) ?? null
export const dayRows = (rows: SearchRow[]) => rows.filter(r => r.day !== null && r.term === null).sort((a,b) => a.day!.localeCompare(b.day!))
export const stateOf = (rule?: SearchRule) => rule?.state === 'done' || rule?.state === 'ignored' ? rule.state : 'pending'
export function rankTerms(rows: SearchRow[], zero = false) {
  return rows.filter(r => !!r.term && r.day === null && (zero ? n(r.misses) > 0 : n(r.hits) > 0))
    .sort((a,b) => zero ? n(b.misses) - n(a.misses) || n(b.lost) - n(a.lost) || n(b.hits) - n(a.hits) || a.term!.localeCompare(b.term!)
      : n(b.hits) - n(a.hits) || n(b.users) - n(a.users) || a.term!.localeCompare(b.term!))
}
export function sourceCounts(row: SearchRow) {
  const total = n(row.hits)
  const hot = Math.min(total,n(row.hot))
  return { typed: total-hot, hot, typedPercent: total ? (total-hot)*100/total : 0, hotPercent: total ? hot*100/total : 0 }
}
export const presets = [
  { id:'today', label:'今日', from:0, to:0 },
  { id:'yesterday', label:'昨日', from:1, to:1 },
  { id:'week', label:'近 7 天', from:6, to:0 },
  { id:'month', label:'近 30 天', from:29, to:0 }
] as const
export const presetPeriod = (preset: typeof presets[number], now = Date.now()): SearchPeriod => ({lo:twDay(preset.from, now),hi:twDay(preset.to, now)})
export const shortDate = (date: string) => date.slice(5).replace('-', '/')
export const periodLabel = (p: SearchPeriod) => p.lo === p.hi ? p.lo.replaceAll('-','/') : p.lo.slice(0,4)===p.hi.slice(0,4) ? shortDate(p.lo) + '–' + shortDate(p.hi) : p.lo.replaceAll('-','/')+'–'+p.hi.replaceAll('-','/')
export const comparisonLabel = (p: SearchPeriod, now = Date.now()) => p.lo === twDay(0,now) && p.hi === p.lo ? '昨日全天' : p.lo === p.hi ? '前一日' : '前期'
