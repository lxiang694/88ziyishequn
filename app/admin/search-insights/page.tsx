'use client'

import { useEffect, useMemo, useState } from 'react'
import AdminIcon from '@/components/admin/AdminIcon'
import {
  type SearchRow, type SearchRule, type SearchSource, type SearchPeriod, type SearchReport,
  twDay, validPeriod, daysInPeriod, previousPeriod, n, fmt, ratio, percent, summaryOf, dayRows,
  rankTerms, stateOf, sourceCounts, presets, presetPeriod, periodLabel, shortDate, comparisonLabel,
} from '@/lib/searchInsightsView'

type Mode = 'overview' | 'popular' | 'zero' | 'trend' | 'aliases'
const url = '/api/admin/search-insights'
const tabs: { id: Mode; label: string }[] = [
  { id:'overview', label:'總覽' }, { id:'popular', label:'熱門詞' }, { id:'zero', label:'零結果' },
  { id:'trend', label:'趨勢' }, { id:'aliases', label:'別名' },
]
const sourceNames: Record<SearchSource,string> = { all:'全部來源', typed:'自行輸入', hot:'點選推薦' }
const states: Record<string,string> = { pending:'待處理', done:'已處理', ignored:'忽略' }
const card = 'min-w-0 w-full rounded-2xl border border-[#dfe8e2] bg-white'
const field = 'min-w-0 w-full max-w-full rounded-lg border border-[#dce5de] bg-white px-3 py-2 text-sm text-[#29483a] min-h-[44px]'
const btn = 'min-w-0 min-h-[44px] rounded-lg border border-[#dce5de] bg-white px-3 py-2 text-sm font-semibold text-[#2d7255] hover:bg-[#f0f5f1] disabled:opacity-50'
const primary = 'min-w-0 min-h-[44px] rounded-lg bg-[#28684e] px-3 py-2 text-sm font-semibold text-white hover:bg-[#20563f] disabled:opacity-50'
const subtle = 'text-[13px] text-[#657b70]'
const linkBtn = 'inline-flex items-center gap-1 min-h-[44px] text-sm font-semibold text-[#2d7255] hover:underline shrink-0'
const statusClass: Record<string,string> = { pending:'bg-[#fff4e4] text-[#965c20]', done:'bg-[#eaf4ed] text-[#2d7255]', ignored:'bg-[#f0f2f0] text-[#69796e]' }

function Status({ rule }: {rule?:SearchRule}) {
  const state = stateOf(rule)
  return <span className={`inline-block max-w-full rounded-md px-1.5 py-0.5 text-[12px] font-semibold ${statusClass[state]}`}>{states[state]}</span>
}
function Baseline({label,value,delta}: {label:string;value:string;delta?:string}) {
  return <p className="mt-1 flex flex-wrap items-baseline gap-x-1.5 text-[12px] text-[#657b70] tabular-nums">
    <span>{label} {value}</span>{delta && <span className="font-semibold text-[#426756]">({delta})</span>}
  </p>
}
function Metric({label,value,note,baseline,onClick,attention=false}:{
  label:string;value:string;note:string;baseline?:React.ReactNode;onClick?:()=>void;attention?:boolean
}) {
  const body = <><p className="text-[13px] font-medium text-[#526d60]">{label}{onClick&&<AdminIcon name="right" className="inline h-4 w-4 align-text-bottom ml-1" />}</p>
    <p className={`mt-1 font-bold text-[clamp(22px,5vw,30px)] leading-tight tracking-tight tabular-nums ${attention?'text-[#a45c21]':'text-[#203e32]'}`}>{value}</p>
    <p className={`mt-1 ${subtle} tabular-nums`}>{note}</p>{baseline}</>
  const classes = `min-w-0 p-3 sm:p-4 rounded-xl text-left ${attention?'bg-[#fff7ed]':'bg-[#f5f8f5]'}`
  return onClick ? <button type="button" onClick={onClick} className={classes+' hover:ring-1 hover:ring-[#a1bca9]'}>{body}</button> : <div className={classes}>{body}</div>
}

function Preview({ title, rows, zero, rules, all, open }: {
  title:string; rows:SearchRow[]; zero:boolean; rules:Map<string,SearchRule>; all:()=>void; open:(term:string)=>void
}) {
  const top=rows.slice(0,3), max=Math.max(1,...top.map(r=>n(zero?r.misses:r.hits)))
  return <section className="min-w-0" aria-label={title}>
    <div className="flex flex-wrap items-center justify-between gap-x-1">
      <h2 className="text-sm font-bold text-[#203e32]">{title}</h2>
      <button className={linkBtn+' text-[13px]'} onClick={all} aria-label={title+'，查看全部 '+rows.length+' 個關鍵字'}>全部<AdminIcon name="right" className="h-3.5 w-3.5"/></button>
    </div>
    {!top.length?<p className={subtle+' py-2'}>{zero?'尚無零結果':'尚無搜尋紀錄'}</p>:
      <ul className="divide-y divide-[#edf1ed]">{top.map((row,i)=>{
        const term=row.term!, count=n(zero?row.misses:row.hits), rule=rules.get(term)
        return <li key={term}>
          <button type="button" onClick={()=>open(term)} aria-label={term+'，'+count+' 次，'+(zero?states[stateOf(rule)]+'，':'')+'設定商品關聯'} className="w-full min-w-0 min-h-[44px] py-1.5 text-left hover:bg-[#f5f8f5]">
            <div className="flex items-start gap-1.5">
              <span className="shrink-0 text-[12px] font-semibold tabular-nums text-[#789184]">{i+1}</span>
              <span className="flex-1 min-w-0 font-semibold text-[13px] text-[#29483a]">{term}</span>
              <span className={'max-w-[36%] text-right text-[13px] font-bold tabular-nums '+(zero?'text-[#a45c21]':'text-[#29483a]')}>{fmt(count)}<span className="text-[12px] font-normal ml-0.5">次</span></span>
            </div>
            <div className="h-1.5 mt-1.5 rounded-full bg-[#edf1ed]"><div className={`h-full rounded-full ${zero?'bg-[#cc924d]':'bg-[#4f8d70]'}`} style={{width:count/max*100+'%'}}/></div>
          </button>
        </li>
      })}</ul>}
  </section>
}

function DailyTrend({rows,onDay}: {rows:SearchRow[];onDay:(day:string)=>void}) {
  const [offset,setOffset]=useState(0)
  const end=Math.max(0,rows.length-offset*7), start=Math.max(0,end-7)
  const points=rows.slice(start,end)
  const max=Math.max(1,...points.map(r=>n(r.hits)))
  return <section className={card+' p-3 sm:p-4'}>
    <div className="flex flex-wrap gap-2 items-center justify-between">
      <div><h2 className="text-base font-bold text-[#203e32]">每日搜尋趨勢</h2><p className={subtle}>{points.length?shortDate(points[0].day!)+'–'+shortDate(points[points.length-1].day!):'尚無紀錄'}</p></div>
      <div className="flex gap-1">
        <button aria-label="較早日期" className={btn+' px-2'} disabled={start===0} onClick={()=>setOffset(x=>x+1)}><AdminIcon name="right" className="h-4 w-4 rotate-180"/></button>
        <button aria-label="較新日期" className={btn+' px-2'} disabled={offset===0} onClick={()=>setOffset(x=>Math.max(0,x-1))}><AdminIcon name="right" className="h-4 w-4"/></button>
      </div>
    </div>
    {points.length===0?<p className={subtle+' py-7 text-center'}>這段期間尚無訪客或搜尋紀錄</p>:<>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-[#657b70]">
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-[#4f8d70]"/>有結果</span>
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-[#cc924d]"/>零結果</span>
        <span className="ml-auto">點選日期查看關鍵字</span>
      </div>
      <div className="mt-3 grid gap-1" style={{gridTemplateColumns:`repeat(${points.length}, minmax(0, 1fr))`}}>
        {points.map(r=>{
          const hits=n(r.hits),misses=Math.min(hits,n(r.misses))
          return <button key={r.day} onClick={()=>onDay(r.day!)} className="min-w-0 rounded-lg hover:bg-[#f2f6f3] px-0.5" aria-label={r.day+'，搜尋 '+hits+' 次，零結果 '+misses+' 次'}>
            <div className="h-28 flex flex-col justify-end items-center">
              <span className="text-[12px] tabular-nums font-semibold text-[#426756] mb-1">{fmt(hits)}</span>
              <div className="flex w-full max-w-[28px] flex-col justify-end rounded-t bg-[#4f8d70]" style={{height:hits?Math.max(6,hits/max*88)+'px':'2px',backgroundColor:hits?'':'#dfe8e2'}}>
                {misses>0&&<span className="block bg-[#cc924d] rounded-t" style={{height:misses/hits*100+'%'}}/>}
              </div>
            </div>
            <span className="block text-[12px] text-[#657b70] tabular-nums mt-1">{shortDate(r.day!)}</span>
          </button>
        })}
      </div>
      <div className="mt-4 divide-y divide-[#edf1ed]">
        {points.slice().reverse().map(r=><button key={r.day} onClick={()=>onDay(r.day!)} className="grid grid-cols-[minmax(0,1fr)_minmax(0,42%)] gap-2 items-start w-full rounded-lg py-2.5 text-left hover:bg-[#f5f8f5]">
          <span className="min-w-0"><span className="font-semibold text-sm text-[#29483a]">{r.day!.replaceAll('-','/')}</span><span className={'block '+subtle}>訪客 {fmt(r.visits)} · 搜尋 {fmt(r.users)} 人次</span></span>
          <span className="min-w-0 text-right"><span className="font-bold text-sm text-[#29483a] tabular-nums">{fmt(r.hits)} 次</span><span className="block text-[13px] text-[#965c20]">零結果 {fmt(r.misses)} · {percent(r.misses,r.hits)}</span></span>
        </button>)}
      </div>
    </>}
  </section>
}

export default function SearchInsights() {
  const [period,setPeriod]=useState<SearchPeriod>(()=>presetPeriod(presets[0]))
  const [src,setSrc]=useState<SearchSource>('all')
  const [draft,setDraft]=useState<SearchPeriod>(period)
  const [draftSrc,setDraftSrc]=useState<SearchSource>(src)
  const [filterOpen,setFilterOpen]=useState(false)
  const [filterError,setFilterError]=useState('')
  const [result,setResult]=useState<{key:string;data:SearchReport}>()
  const [error,setError]=useState('')
  const [loading,setLoading]=useState(true)
  const [rev,setRev]=useState(0)
  const [mode,setMode]=useState<Mode>('overview')
  const [filter,setFilter]=useState('')
  const [stateFilter,setStateFilter]=useState<'all'|'pending'|'done'|'ignored'>('all')
  const [limit,setLimit]=useState(12)
  const [edit,setEdit]=useState<SearchRule>()
  const [existing,setExisting]=useState(false)
  const [find,setFind]=useState('')
  const [editError,setEditError]=useState('')
  const [busy,setBusy]=useState(false)
  const key=new URLSearchParams({...period,src}).toString()
  const data=result?.key===key?result.data:undefined

  useEffect(()=>{
    const controller=new AbortController()
    let live=true
    setLoading(true);setError('')
    fetch(url+'?'+key,{cache:'no-store',signal:controller.signal}).then(async r=>{
      const j=await r.json()
      if(!r.ok)throw Error(j.error||'無法載入搜尋分析')
      if(!Array.isArray(j.rows)||!Array.isArray(j.rules)||!Array.isArray(j.catalog))throw Error('資料格式錯誤')
      if(live)setResult({key,data:j})
    }).catch(e=>{if(live&&!controller.signal.aborted)setError(e.message||'載入失敗')}).finally(()=>{if(live)setLoading(false)})
    return()=>{live=false;controller.abort()}
  },[key,rev])
  useEffect(()=>{
    if(!edit)return
    const escape=(e:KeyboardEvent)=>{if(e.key==='Escape'&&!busy)setEdit(undefined)}
    window.addEventListener('keydown',escape)
    return()=>window.removeEventListener('keydown',escape)
  },[edit,busy])

  const rows=data?.rows??[]
  const summary=summaryOf(rows)
  const rules=useMemo(()=>new Map((data?.rules??[]).map(r=>[r.term,r])),[data])
  const popular=rankTerms(rows)
  const misses=rankTerms(rows,true)
  const pending=misses.filter(r=>stateOf(rules.get(r.term!))==='pending')
  const comparison=data?.comparison
  const baseline=comparison?.available && comparison.recordedDays>0?comparison.summary:null
  const currentIncomplete=period.hi===twDay()
  const compareLabel=comparisonLabel(period)
  const previousLabel=comparison ? periodLabel(comparison) : ''
  const daily=dayRows(rows)
  const canCompareChange=!!baseline && !currentIncomplete && comparison!.recordedDays===daysInPeriod(comparison!) && daily.length===daysInPeriod(period)
  const deltaCount=(a:number,b:number)=>{const d=a-b;return (d>0?'+':d<0?'−':'')+fmt(Math.abs(d))}
  const deltaRate=(a:number|null,b:number|null)=>{if(a===null||b===null)return undefined;const d=a-b;return (d>0?'+':'')+d.toFixed(1)+' 個百分點'}
  const applyPreset=(p:typeof presets[number])=>{setPeriod(presetPeriod(p));setFilterOpen(false);setFilterError('');setLimit(12)}
  const showMode=(next:Mode,onlyPending=false)=>{setMode(next);setStateFilter(onlyPending?'pending':'all');setFilter('');setLimit(12)}
  const open=(term:string)=>{setFind('');setEditError('');const rule=rules.get(term);setExisting(!!rule);setEdit(rule?{...rule,products:[...rule.products]}:{term,state:'pending',products:[]})}
  const drill=(day:string)=>{setPeriod({lo:day,hi:day});showMode('popular');setFilterOpen(false)}
  const applyFilter=()=>{
    if(!validPeriod(draft)){setFilterError('請選擇有效日期，最多 90 天，且不能超過今天。');return}
    setPeriod(draft);setSrc(draftSrc);setFilterOpen(false);setFilterError('');setLimit(12)
  }
  const toggleFilter=()=>{
    if(!filterOpen){setDraft(period);setDraftSrc(src);setFilterError('')}
    setFilterOpen(v=>!v)
  }

  async function save(rule:SearchRule) {
    if(busy)return
    setBusy(true);setEditError('')
    try{
      const res=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(rule)})
      if(!res.ok)throw Error((await res.json()).error||'儲存失敗')
      setEdit(undefined);setRev(x=>x+1)
    }catch(e){setEditError(e instanceof Error?e.message:'儲存失敗')}finally{setBusy(false)}
  }

  const filteredTerms=(mode==='aliases'?(data?.rules??[]).map(r=>r.term): (mode==='zero'?misses:popular).map(r=>r.term!))
    .filter(t=>t.toLocaleLowerCase().includes(filter.trim().toLocaleLowerCase()))
    .filter(t=>stateFilter==='all'||stateOf(rules.get(t))===stateFilter)
  const termRows=new Map(popular.map(r=>[r.term!,r]))
  const sources=summary?sourceCounts(summary):null

  return <div className="mx-auto w-full max-w-6xl min-w-0 space-y-3 text-[#29483a] pb-8" style={{overflowWrap:'anywhere'}}>
    <h1 className="sr-only">搜尋分析</h1>
    <section className={card+' p-2.5 sm:p-3'} aria-label="統計日期與來源">
      <div className="grid grid-cols-4 big:grid-cols-2 gap-1 rounded-xl bg-[#eef3ef] p-1">
        {presets.map(p=>{const selected=presetPeriod(p);const active=selected.lo===period.lo&&selected.hi===period.hi
          return <button key={p.id} onClick={()=>applyPreset(p)} aria-pressed={active} className={`min-w-0 min-h-[44px] rounded-lg px-1 py-1.5 text-[13px] font-semibold ${active?'bg-[#28684e] text-white':'text-[#526d60] hover:bg-white/80'}`}>{p.label}</button>
        })}
      </div>
      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
        <div className="flex-1 min-w-0 text-[13px] text-[#657b70] tabular-nums"><span className="font-semibold text-[#29483a]">{periodLabel(period)}</span><span> · {sourceNames[src]}</span>{currentIncomplete&&<span> · 截至目前</span>}</div>
        <button type="button" className={btn+' inline-flex items-center gap-1 px-2 min-h-[44px]'} onClick={toggleFilter} aria-expanded={filterOpen}><AdminIcon name="funnel" className="h-4 w-4 shrink-0"/>篩選</button>
        <button type="button" className={btn+' flex items-center justify-center w-10 px-1 min-h-[44px]'} disabled={loading} onClick={()=>setRev(x=>x+1)} aria-label="更新搜尋數據" title="更新數據"><AdminIcon name="repeat" className={`h-5 w-5 ${loading?'animate-spin':''}`}/></button>
      </div>
      {filterOpen&&<div className="mt-3 pt-3 border-t border-[#e4ebe5] space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <label className={subtle+' min-w-0'}>起日<input type="date" aria-label="起日" className={field+' block mt-1'} value={draft.lo} max={twDay()} onChange={e=>setDraft(x=>({...x,lo:e.target.value}))}/></label>
          <label className={subtle+' min-w-0'}>迄日<input type="date" aria-label="迄日" className={field+' block mt-1'} value={draft.hi} max={twDay()} onChange={e=>setDraft(x=>({...x,hi:e.target.value}))}/></label>
        </div>
        <label className={subtle+' block'}>搜尋來源<select value={draftSrc} className={field+' block mt-1'} onChange={e=>setDraftSrc(e.target.value as SearchSource)}>{Object.entries(sourceNames).map(([v,label])=><option key={v} value={v}>{label}</option>)}</select></label>
        {filterError&&<p role="alert" className="text-sm text-red-700">{filterError}</p>}
        <div className="grid grid-cols-2 gap-2"><button className={btn} onClick={()=>setFilterOpen(false)}>取消</button><button className={primary} onClick={applyFilter}>套用篩選</button></div>
      </div>}
    </section>
    {error&&<p role="alert" className="text-sm rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-amber-800">{data?'更新失敗，暫時顯示上次資料。':'暫時無法取得數據，請更新。'} {error}</p>}
    {!summary&&!error&&<section className={card+' p-4 text-sm text-[#657b70]'} role="status">{loading?'載入搜尋數據…':'暫無可用統計'}</section>}
    {summary&&<>
      <section aria-label="搜尋核心指標" className={card+' p-2.5 sm:p-3'}>
        <div className="flex items-center justify-between gap-2 mb-2 px-1">
          <h2 className="text-sm font-bold text-[#203e32]">搜尋表現</h2>
          <span className="text-[12px] text-[#657b70]">{loading?'更新中…':baseline?`對比 ${compareLabel}`:comparison&&comparison.available?'前期無紀錄':'暫無可比較資料'}</span>
        </div>
        <div className="grid grid-cols-2 big:grid-cols-1 lg:grid-cols-4 gap-2">
          <Metric label="搜尋次數" value={fmt(summary.hits)} note={fmt(summary.users)+' 搜尋人次'}
            baseline={baseline&&<Baseline label={compareLabel} value={fmt(baseline.hits)+' 次'} delta={canCompareChange?deltaCount(n(summary.hits),n(baseline.hits)):undefined}/>}/>
          <Metric label="搜尋使用率" value={percent(summary.users,summary.visits)} note={fmt(summary.users)+' / '+fmt(summary.visits)+' 訪客人次'}
            baseline={baseline&&<Baseline label={compareLabel} value={percent(baseline.users,baseline.visits)} delta={canCompareChange?deltaRate(ratio(summary.users,summary.visits),ratio(baseline.users,baseline.visits)):undefined}/>}/>
          <Metric label="零結果率" value={percent(summary.misses,summary.hits)} note={fmt(summary.misses)+' 次找不到商品'} attention={n(summary.misses)>0}
            baseline={baseline&&<Baseline label={compareLabel} value={percent(baseline.misses,baseline.hits)} delta={canCompareChange?deltaRate(ratio(summary.misses,summary.hits),ratio(baseline.misses,baseline.hits)):undefined}/>}/>
          <Metric label="待處理關鍵字" value={fmt(pending.length)} note={fmt(misses.length)+' 個零結果詞'} attention={pending.length>0} onClick={()=>showMode('zero',true)}
            baseline={<p className="mt-1 text-[12px] text-[#657b70]">查看並關聯商品</p>}/>
        </div>
        {sources&&<div className="mt-3 px-1 pb-1">
          <div className="h-2.5 flex rounded-full bg-[#edf1ed] overflow-hidden" role="img" aria-label={'自行輸入 '+fmt(sources.typed)+' 次，點選推薦 '+fmt(sources.hot)+' 次'}>
            <div className="h-full bg-[#4f8d70]" style={{width:sources.typedPercent+'%'}}/><div className="h-full bg-[#b8cfc0]" style={{width:sources.hotPercent+'%'}}/>
          </div>
          <div className="mt-1.5 flex flex-wrap justify-between gap-x-3 gap-y-1 text-[13px] text-[#526d60]">
            <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 shrink-0 rounded-sm bg-[#4f8d70]"/>自行輸入 <b className="tabular-nums">{fmt(sources.typed)}</b></span>
            <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 shrink-0 rounded-sm bg-[#b8cfc0]"/>點選推薦 <b className="tabular-nums">{fmt(sources.hot)}</b></span>
          </div>
        </div>}
        {comparison&&baseline&&<p className="px-1 mt-2 text-[12px] text-[#657b70]">比較期：{previousLabel}{currentIncomplete?'（全天資料，今日尚未結束）':''}{comparison.recordedDays<daysInPeriod(comparison)?` · ${comparison.recordedDays} 天有紀錄`:''}</p>}
        {!comparison&&previousPeriod(period)===null&&<p className="px-1 mt-2 text-[12px] text-[#657b70]">比較期超出近 90 天保留範圍</p>}
      </section>

      <nav aria-label="搜尋分析分頁" className="grid grid-cols-5 big:grid-cols-3 gap-1 rounded-xl bg-[#e8efea] p-1">
        {tabs.map(t=><button key={t.id} onClick={()=>showMode(t.id)} aria-pressed={mode===t.id} className={`min-w-0 min-h-[44px] rounded-lg px-1 text-[13px] font-semibold ${mode===t.id?'bg-white text-[#245f48] shadow-sm':'text-[#657b70] hover:bg-white/70'}`}>{t.label}</button>)}
      </nav>

      {mode==='overview'&&<div className={card+' p-3 sm:p-4 grid grid-cols-1 xs:grid-cols-2 big:grid-cols-1 gap-x-4 gap-y-3'}>
        <Preview title="零結果 TOP 3" rows={misses} zero rules={rules} all={()=>showMode('zero')} open={open}/>
        <Preview title="熱門詞 TOP 3" rows={popular} zero={false} rules={rules} all={()=>showMode('popular')} open={open}/>
      </div>}
      {mode==='trend'&&<DailyTrend key={key} rows={daily} onDay={drill}/>}
      {(mode==='popular'||mode==='zero'||mode==='aliases')&&<section className={card+' p-3 sm:p-4'}>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div><h2 className="text-base font-bold text-[#203e32]">{mode==='popular'?'熱門關鍵字':mode==='zero'?'零結果關鍵字':'別名與處理紀錄'}</h2><p className={subtle}>{fmt(filteredTerms.length)} 個關鍵字{mode==='zero'?' · 依找不到商品次數排序':''}</p></div>
          {mode==='aliases'&&<button className={primary+' inline-flex items-center gap-1'} onClick={()=>open('')}><AdminIcon name="plus" className="h-4 w-4 shrink-0"/>新增別名</button>}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_180px] gap-2 mb-2">
          <input className={field} aria-label="篩選關鍵字" placeholder="輸入關鍵字篩選" value={filter} onChange={e=>{setFilter(e.target.value);setLimit(12)}}/>
          {mode!=='popular'&&<select className={field} aria-label="處理狀態" value={stateFilter} onChange={e=>{setStateFilter(e.target.value as typeof stateFilter);setLimit(12)}}><option value="all">全部狀態</option>{Object.entries(states).map(([v,label])=><option key={v} value={v}>{label}</option>)}</select>}
        </div>
        {!filteredTerms.length?<p className={subtle+' text-center py-6'}>目前沒有符合的紀錄</p>:<ul className="divide-y divide-[#edf1ed]">
          {filteredTerms.slice(0,limit).map((term,i)=>{
            const rule=rules.get(term),row=termRows.get(term)
            return <li key={term} className="py-3 min-w-0">
              <div className="flex gap-2 items-start">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1"><span className="text-[13px] text-[#789184] tabular-nums font-semibold">{i+1}</span><b className="text-sm text-[#29483a]">{term}</b>{(rule||mode==='zero')&&<Status rule={rule}/>}</div>
                  <p className="mt-1 text-[13px] text-[#657b70] tabular-nums">{mode==='aliases'?('已關聯 '+fmt(rule?.products.length)+' 件商品'):(row?`搜尋 ${fmt(row.hits)} 次 · ${fmt(row.users)} 人次`:'沒有本期搜尋紀錄')}</p>
                  {row&&mode!=='aliases'&&<p className="text-[13px] text-[#657b70]">推薦 {fmt(row.hot)} 次 · <span className={n(row.misses)>0?'text-[#965c20]':''}>零結果 {fmt(row.misses)} 次（{fmt(row.lost)} 人次）</span></p>}
                </div>
                <button className={btn+' shrink-0 px-2'} onClick={()=>open(term)}>{mode==='zero'?'關聯商品':'設定'}</button>
              </div>
            </li>
          })}
        </ul>}
        {filteredTerms.length>limit&&<button className={btn+' w-full mt-2'} onClick={()=>setLimit(x=>x+12)}>顯示更多（{fmt(filteredTerms.length-limit)}）</button>}
      </section>}
      <details className={card+' px-3 py-2 text-[13px] text-[#657b70]'}>
        <summary className="cursor-pointer font-medium">統計說明</summary>
        <ul className="list-disc pl-5 mt-2 space-y-1">
          <li>台灣時間，保留近 90 天。同一瀏覽器每天計一次，跨日累加；訪客包含進入首頁或搜尋的瀏覽器。</li>
          <li>使用率為搜尋人次 ÷ 訪客人次；零結果率為無結果搜尋次數 ÷ 搜尋次數。同詞同來源 30 秒內去重。</li>
          <li>目前僅儲存每日累計，今日與昨日全天作參考，不宣稱是同時段對比。查詢來源篩選會套用於本期及前期。</li>
          <li>零結果不一定代表需要進貨。先確認別名、商品分類或上架狀態；確實沒有對應商品，再評估選品。</li>
        </ul>
      </details>
    </>}

    {edit&&data&&<div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-[#132920]/45 p-2 sm:p-4">
      <div role="dialog" aria-modal="true" aria-label="搜尋別名與商品關聯" className="max-h-[90vh] max-h-[90dvh] w-full max-w-lg min-w-0 overflow-y-auto rounded-2xl bg-white p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-bold text-lg text-[#203e32]">搜尋別名與商品關聯</h2><button disabled={busy} className="min-h-[44px] w-10 shrink-0 flex items-center justify-center" onClick={()=>setEdit(undefined)} aria-label="關閉"><AdminIcon name="close"/></button>
        </div>
        <label className="block text-sm font-medium">搜尋關鍵字<input className={field+' mt-1'} placeholder="輸入關鍵字" aria-label="搜尋關鍵字" maxLength={40} value={edit.term} readOnly={existing} onChange={e=>setEdit({...edit,term:e.target.value})}/></label>
        <label className="block text-sm font-medium">處理狀態<select className={field+' mt-1'} value={edit.state} onChange={e=>setEdit({...edit,state:e.target.value})}>{Object.entries(states).map(([v,label])=><option key={v} value={v}>{label}</option>)}</select></label>
        <p className={subtle}>已選 {edit.products.length} 件。顧客搜尋此詞時會一併列出商品；處理狀態只作後台標記。</p>
        <input className={field} placeholder="篩選商品名稱" aria-label="篩選商品名稱" value={find} onChange={e=>setFind(e.target.value)}/>
        <div className="max-h-[30vh] divide-y overflow-y-auto overscroll-contain">
          {data.catalog.filter(p=>p.product_name.toLocaleLowerCase().includes(find.toLocaleLowerCase())).map(p=><label key={p.id} className="flex items-start gap-3 py-3 min-w-0">
            <input className="w-5 h-5 shrink-0 mt-0.5 accent-[#28684e]" type="checkbox" checked={edit.products.includes(p.id)} disabled={busy||(!edit.products.includes(p.id)&&edit.products.length>=50)} onChange={e=>setEdit({...edit,products:e.target.checked?[...edit.products,p.id]:edit.products.filter(x=>x!==p.id)})}/>
            <span className="min-w-0 text-sm">{p.product_name}</span>
          </label>)}
        </div>
        {editError&&<p role="alert" className="text-sm text-red-700">{editError}</p>}
        <div className="grid grid-cols-2 gap-2"><button className={btn} disabled={busy} onClick={()=>setEdit(undefined)}>取消</button><button className={primary} disabled={busy||!edit.term.trim()} onClick={()=>save(edit)}>{busy?'儲存中…':'儲存設定'}</button></div>
        {existing&&<button className={btn+' w-full text-red-700'} disabled={busy} onClick={()=>{if(confirm('移除此別名與處理標記？搜尋統計將保留。'))save({...edit,state:'delete'})}}>移除設定</button>}
      </div>
    </div>}
  </div>
}
