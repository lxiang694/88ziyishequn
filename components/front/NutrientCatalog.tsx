'use client'
import { useMemo, useState } from 'react'
import Link from 'next/link'
import { MagnifyingGlassIcon, ArrowRightIcon, Squares2X2Icon } from '@heroicons/react/24/outline'
import { NUTRIENT_CATEGORIES, NUTRIENT_FUNCTIONS, categoryLabel, filterNutrients, type Nutrient } from '@/lib/nutrients'

type Item = Pick<Nutrient, 'slug' | 'name' | 'english_name' | 'symbol' | 'category' | 'functions' | 'aliases' | 'summary'>
const symbolStyle: Record<string, string> = {
  vitamins: 'bg-amber-50 text-amber-800', minerals: 'bg-green-100 text-green-900',
  'fatty-acids': 'bg-sky-50 text-sky-900', protein: 'bg-orange-50 text-orange-900',
  'carbs-fiber': 'bg-lime-50 text-lime-900', other: 'bg-violet-50 text-violet-900',
}
export default function NutrientCatalog({ entries }: { entries: Item[] }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [bodyFunction, setBodyFunction] = useState('')
  const shown = useMemo(() => filterNutrients(entries, category, bodyFunction, query), [entries, category, bodyFunction, query])
  const activeTitle = query.trim() ? '搜尋結果' : category ? categoryLabel(category) : bodyFunction ? bodyFunction + '相關營養素' : '認識常見營養素'
  const reset = () => { setQuery(''); setCategory(''); setBodyFunction('') }
  return <>
    <section className="relative overflow-hidden rounded-2xl bg-[#285840] py-7 px-5 sm:p-8 text-white shadow-sm">
      <div className="relative z-10 sm:max-w-[70%]">
        <h1 className="text-3xl sm:text-4xl font-bold leading-snug">營養素百科</h1>
        <p className="mt-2 text-green-50 leading-relaxed text-base sm:text-lg">從身體需要什麼開始，認識營養素的作用、運作方式與缺乏風險。</p>
        <label className="mt-5 flex items-center gap-2 max-w-lg bg-white text-gray-800 rounded-xl px-4 focus-within:ring-2 ring-green-300">
          <MagnifyingGlassIcon aria-hidden="true" className="w-6 h-6 shrink-0 text-gray-500" />
          <input type="search" value={query} onChange={e => setQuery(e.target.value)} aria-label="搜尋營養素" placeholder="搜尋：鎂、B12、魚油" className="w-full min-w-0 py-3.5 bg-transparent border-0 outline-none focus:outline-none text-base" />
        </label>
      </div>
      <div aria-hidden="true" className="hidden sm:grid absolute right-8 top-1/2 -translate-y-1/2 rotate-[-8deg] grid-cols-2 gap-3 text-lg font-bold text-green-100">
        {['Mg','D','Fe','ω3'].map(s => <span key={s} className="flex items-center justify-center w-16 h-16 rounded-2xl bg-white/10 border border-green-200/30">{s}</span>)}
      </div>
    </section>
    <div className="mt-6 grid gap-5 md:grid-cols-[195px_minmax(0,1fr)] items-start">
      <aside className="bg-white rounded-2xl border border-green-100 p-3 sm:p-4 shadow-sm">
        <h2 className="text-lg font-bold text-gray-900 mb-2">營養素分類</h2>
        <div className="flex flex-wrap md:flex-col gap-1.5" role="group" aria-label="營養素分類">
          {[{ id: '', label: '全部', mark: '' }, ...NUTRIENT_CATEGORIES].map(c => <button key={c.id} type="button" aria-pressed={category === c.id} onClick={() => setCategory(c.id)}
            className={`min-h-[46px] rounded-lg px-3 py-2 font-medium text-sm sm:text-base flex items-center gap-2 text-left ${category === c.id ? 'bg-green-100 text-green-900 font-bold' : 'text-gray-700 hover:bg-green-50'}`}>
            {c.mark ? <span aria-hidden="true" className="hidden md:inline-block min-w-8 text-green-700 font-bold text-sm">{c.mark}</span> : <Squares2X2Icon aria-hidden="true" className="hidden md:inline-block w-5 h-5 mr-3" />}{c.label}
          </button>)}
        </div>
      </aside>
      <section className="min-w-0">
        <h2 className="text-lg font-bold text-gray-900">依身體功能探索</h2>
        <div className="flex flex-wrap gap-2 mt-3 mb-5" role="group" aria-label="身體功能">
          {['', ...NUTRIENT_FUNCTIONS].map(fn => <button key={fn} type="button" aria-pressed={bodyFunction === fn} onClick={() => setBodyFunction(fn)}
            className={`min-h-[44px] px-3 py-2 rounded-xl border text-sm sm:text-base font-medium ${bodyFunction === fn ? 'bg-green-100 border-green-700 text-green-900 font-bold' : 'bg-white border-gray-200 text-gray-700 hover:bg-green-50'}`}>{fn || '全部'}</button>)}
        </div>
        <div className="flex justify-between items-center gap-2 mb-3" aria-live="polite">
          <h2 className="text-xl font-bold text-gray-900">{activeTitle}</h2>
          <span className="shrink-0 text-sm text-gray-600">{shown.length} 個項目</span>
        </div>
        {(query || category || bodyFunction) && <button type="button" onClick={reset} className="mb-3 text-green-800 underline underline-offset-4 min-h-[44px]">清除篩選</button>}
        {shown.length ? <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {shown.map(n => <Link key={n.slug} href={`/health-articles/nutrients/${n.slug}`} className="group flex flex-col gap-3 min-w-0 p-4 rounded-2xl bg-white border border-green-100 shadow-sm hover:shadow-md hover:border-green-500 focus-visible:ring-2 ring-green-500">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className={`w-13 h-12 min-w-[52px] px-2 shrink-0 rounded-xl flex items-center justify-center text-lg font-bold ${symbolStyle[n.category] || 'bg-green-100 text-green-900'}`}>{n.symbol}</span>
              <div className="min-w-0"><h3 className="text-lg font-bold leading-snug break-words text-gray-900">{n.name}</h3><p className="text-sm text-gray-600 break-words">{n.english_name}</p></div>
            </div>
            <p className="text-base leading-relaxed text-gray-700">{n.summary}</p>
            <div className="flex flex-wrap gap-1.5">{n.functions.map(fn => <span key={fn} className="px-2 py-1.5 rounded-md text-xs bg-green-50 text-green-900 font-medium">{fn}</span>)}</div>
            <div className="pt-3 mt-auto border-t border-gray-100 text-green-800 font-bold flex justify-between items-center text-sm">查看營養素介紹<ArrowRightIcon aria-hidden="true" className="w-5 h-5 group-hover:translate-x-0.5 transition-transform" /></div>
          </Link>)}
        </div> : <div className="rounded-2xl p-6 bg-white border border-gray-200"><p className="text-gray-700">沒有符合的項目，請嘗試其他關鍵字或分類。</p><button type="button" className="btn-primary mt-4" onClick={reset}>顯示全部</button></div>}
        <p className="mt-5 text-sm leading-relaxed text-gray-600">本百科提供一般營養知識，不作個人診斷。單一症狀可能有多種原因；其他機能成分不等同必需營養素。</p>
      </section>
    </div>
  </>
}
