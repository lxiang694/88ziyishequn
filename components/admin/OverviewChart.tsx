'use client'
import { useState } from 'react'
import type { OverviewData } from '@/lib/adminOverview'
import { formatPrice } from '@/lib/utils'

type Metric = 'revenue' | 'orders' | 'uv' | 'pv'
const definitions: { id: Metric; label: string }[] = [
  { id: 'revenue', label: '營業額' }, { id: 'orders', label: '訂單' },
  { id: 'uv', label: '訪客' }, { id: 'pv', label: '瀏覽量' },
]
const fmt = (n: number, metric: Metric) => metric === 'revenue' ? formatPrice(n) : n.toLocaleString('zh-TW')
function axis(n: number, metric: Metric) {
  if (metric === 'revenue' && n >= 10000) return (n / 10000).toLocaleString('zh-TW', {maximumFractionDigits: 1}) + '萬'
  return n.toLocaleString('zh-TW', { maximumFractionDigits: 0 })
}
function niceMax(max: number) {
  if (max <= 4) return 4
  const size = 10 ** Math.floor(Math.log10(max / 4))
  return Math.ceil(max / (size * 4)) * size * 4
}
export default function OverviewChart({ data }: { data: OverviewData }) {
  const [metric, setMetric] = useState<Metric>('revenue')
  const [mode, setMode] = useState<'day' | 'week'>('day')
  const [selected, setSelected] = useState<number | null>(null)
  const options = definitions.filter(d => d.id === 'revenue' || d.id === 'orders' ? data.sales !== null : data.traffic !== null)
  const active = options.find(o => o.id === metric) || options[0]
  if (!active) return null
  const m = active.id
  const value = (v: object) => Number((v as Record<string, number>)[m]) || 0
  const source = m === 'revenue' || m === 'orders' ? data.sales! : data.traffic!
  const points = mode === 'day'
    ? source.hourly.map(p => ({ label: p.label, a: value(p.today), b: value(p.previous), current: false }))
    : source.daily.map(p => ({ label: p.date.slice(5).replace('-', '/'), a: value(p.value), b: null as number | null, current: p.current }))
  const max = niceMax(Math.max(0, ...points.flatMap(p => [p.a,p.b ?? 0])))
  const focus = points[selected !== null && selected < points.length ? selected : points.length - 1]
  return (
    <section className="rounded-2xl bg-white border border-[#dfe8e2] p-4 sm:p-5" aria-label="營運趨勢">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div><h2 className="text-lg font-bold text-[#203e32]">營運趨勢</h2>
          <p className="text-[13px] text-[#688075] mt-1">{mode === 'day' ? '今日與昨日同期累計' : '近 7 天 · 今日尚未結束'}</p></div>
        <div className="flex rounded-lg bg-[#eef3ef] p-1 text-sm" aria-label="趨勢期間">
          {([{id:'day' as const,label:'今日對比'},{id:'week' as const,label:'近 7 天'}]).map(t => <button key={t.id} aria-pressed={mode === t.id}
            onClick={() => { setMode(t.id); setSelected(null) }} className={`px-3 py-2 rounded-md font-semibold ${mode===t.id ? 'bg-white text-[#275d46] shadow-sm' : 'text-[#667c71]'}`}>{t.label}</button>)}
        </div>
      </div>
      <div className="flex flex-wrap gap-2 mb-4">
        {options.map(d => <button key={d.id} aria-pressed={m===d.id} onClick={() => { setMetric(d.id); setSelected(null) }}
          className={`text-[13px] px-3 py-2 rounded-lg font-semibold border ${m===d.id ? 'bg-[#e5f0e9] text-[#245f48] border-[#c7dfd0]' : 'bg-white text-[#657b70] border-[#e0e7e2]'}`}>{d.label}</button>)}
      </div>
      <div className="flex flex-wrap items-center gap-4 text-[13px] text-[#566f62] mb-3">
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 bg-[#30795c] rounded-sm" />{mode==='day' ? '今日' : '每日'}</span>
        <span className="flex items-center gap-1.5"><span className={`w-3 h-3 rounded-sm ${mode==='day' ? 'bg-[#ccd9d1]' : 'bg-[#7ab398]'}`} />{mode==='day' ? '昨日' : '今日（截至目前）'}</span>
        {m==='revenue' && <span className="ml-auto text-[#71877b]">單位：NT$</span>}
      </div>
      <div className="flex gap-2">
        <div aria-hidden className="h-[164px] sm:h-[200px] flex flex-col justify-between text-[11px] sm:text-[12px] text-[#657b70] text-right shrink-0 pt-0.5">
          {[max,max*0.75,max*0.5,max*0.25,0].map((v,i) => <span key={i}>{axis(v,m)}</span>)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="relative h-[164px] sm:h-[200px]">
            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none" aria-hidden>{[0,1,2,3,4].map(i => <div key={i} className="h-px bg-[#e8eee9]" />)}</div>
            <div className="relative flex items-end h-full gap-1 sm:gap-2">
              {points.map((p,i) => <button key={p.label + i} type="button" title={p.label + ' ' + fmt(p.a,m) + (p.b===null?'':' / '+fmt(p.b,m))}
                aria-label={p.label + ' ' + fmt(p.a,m) + (p.b===null?'':'，昨日 '+fmt(p.b,m))} aria-pressed={focus===p}
                onClick={() => setSelected(i)} className={`flex-1 min-w-0 h-full flex items-end justify-center gap-[3px] sm:gap-1 rounded-t-md px-0.5 ${focus===p?'bg-[#eff5f0]/75':''}`}>
                <span className={`max-w-[30px] flex-1 rounded-t-md ${p.current?'bg-[#7ab398]':'bg-[#30795c]'}`} style={{ height: p.a <= 0 ? 0 : Math.max(2,p.a/max*100)+'%' }} />
                {p.b!==null && <span className="max-w-[30px] flex-1 rounded-t-md bg-[#ccd9d1]" style={{height:p.b<=0?0:Math.max(2,p.b/max*100)+'%'}} />}
              </button>)}
            </div>
          </div>
          <div aria-hidden className="flex gap-1 sm:gap-2 mt-2">{points.map((p,i) => <span key={i} className={`flex-1 min-w-0 text-center leading-tight text-[10px] sm:text-[12px] tabular-nums ${focus===p?'font-bold text-[#245f48]':'text-[#71877b]'}`}>{p.label}</span>)}</div>
        </div>
      </div>
      {focus && <div className="mt-4 rounded-xl bg-[#f3f7f4] p-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-sm" aria-live="polite">
        <span className="font-semibold text-[#526c60]">{mode==='day' ? '截至 '+focus.label : focus.label + (focus.current?'（截至目前）':'')}</span>
        <div className="flex flex-wrap gap-x-4 gap-y-1 tabular-nums"><span><span className="text-[#657b70] mr-2">{mode==='day'?'今日':active.label}</span><strong className="text-[#275d46]">{fmt(focus.a,m)}</strong></span>
          {focus.b!==null && <span><span className="text-[#657b70] mr-2">昨日</span><strong className="text-[#46594f]">{fmt(focus.b,m)}</strong></span>}</div>
      </div>}
    </section>
  )
}
