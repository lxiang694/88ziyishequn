'use client'
import { useCallback, useEffect, useState, FormEvent } from 'react'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { NUTRIENT_CATEGORIES, NUTRIENT_FUNCTIONS, categoryLabel, filterNutrients, validateNutrient, type Nutrient } from '@/lib/nutrients'

type Product = { slug: string; product_name: string }
const inputClass = 'w-full p-3 border border-gray-300 rounded-xl bg-white text-gray-900'
const labelClass = 'block text-sm font-bold text-gray-800 mb-1.5'
const blank = (): Nutrient => ({
  slug: '', name: '', english_name: '', symbol: '', category: 'vitamins', functions: [], aliases: [],
  summary: '', roles: [], mechanism: [], deficiency: [], risk_groups: '', food_sources: [],
  intake_info: '', precautions: '', synergy: '', references: [{ label: '', url: '' }],
  related_slugs: [], product_slugs: [], is_published: false, sort_order: 100, updated_at: ''
})
function toggle(list: string[], v: string) { return list.includes(v) ? list.filter(x => x !== v) : [...list, v] }
const splitLines = (s: string) => s.split('\n').map(x => x.trim()).filter(Boolean)

export default function AdminNutrientsPage() {
  const [entries, setEntries] = useState<Nutrient[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [productsAvailable, setProductsAvailable] = useState(true)
  const [ready, setReady] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [status, setStatus] = useState('all')
  const [editor, setEditor] = useState<{ value: Nutrient; original: string | null } | null>(null)
  const [busy, setBusy] = useState(false)
  const load = useCallback(async () => {
    setLoading(true); setError('')
    try {
      const response = await fetch('/api/admin/nutrients', { cache: 'no-store' })
      const d = await response.json()
      if (!response.ok || !d.success) throw new Error(d.error || '載入失敗')
      setEntries(d.data); setReady(d.ready); setProducts(d.products || []); setProductsAvailable(d.productsAvailable !== false)
    } catch (e) { setError(e instanceof Error ? e.message : '無法載入資料'); setReady(false) }
    finally { setLoading(false) }
  }, [])
  useEffect(() => { void load() }, [load])
  const filtered = filterNutrients(entries, category, '', query).filter(n => status === 'all' || n.is_published === (status === 'published'))
  const persist = async (n: Nutrient, original: string | null) => {
    const checked = validateNutrient(n)
    if (!checked.ok) { toast.error(checked.error); return false }
    setBusy(true)
    try {
      const res = await fetch(original ? `/api/admin/nutrients/${original}` : '/api/admin/nutrients', { method: original ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(checked.data) })
      const d = await res.json()
      if (!res.ok || !d.success) throw new Error(d.error || '儲存失敗')
      toast.success(n.is_published ? '已儲存並發布' : '已儲存為草稿')
      setEditor(null); await load(); return true
    } catch (e) { toast.error(e instanceof Error ? e.message : '儲存失敗'); return false }
    finally { setBusy(false) }
  }
  const remove = async (n: Nutrient) => {
    if (!confirm(`確定刪除「${n.name}」？此操作無法還原，若只是暫停公開，請改為下架。`)) return
    setBusy(true)
    try {
      const res = await fetch(`/api/admin/nutrients/${n.slug}`, { method: 'DELETE' })
      const d = await res.json()
      if (!res.ok || !d.success) throw new Error(d.error || '刪除失敗')
      toast.success('已刪除'); await load()
    } catch (e) { toast.error(e instanceof Error ? e.message : '刪除失敗') }
    finally { setBusy(false) }
  }
  if (editor) return <div>
    <button type="button" className="text-green-800 font-bold min-h-[44px] mb-3" disabled={busy} onClick={() => { if (confirm('離開編輯？未儲存的內容不會保留。')) setEditor(null) }}>‹ 返回營養素列表</button>
    <NutrientEditor key={editor.original || 'new'} initial={editor.value} existing={!!editor.original} entries={entries} products={products} productsAvailable={productsAvailable} busy={busy} onSave={n => persist(n, editor.original)} />
  </div>
  return <div>
    <div className="flex flex-wrap gap-3 items-center justify-between mb-5">
      <div><h1 className="text-2xl font-bold text-gray-900">營養素百科管理</h1><p className="text-sm text-gray-600 mt-1">共 {entries.length} 項 · 已發布 {entries.filter(n => n.is_published).length} 項</p></div>
      <div className="flex flex-wrap gap-2"><Link href="/health-articles/nutrients" target="_blank" className="btn-secondary">查看前台 ↗</Link><button type="button" className="btn-primary" onClick={() => setEditor({ value: blank(), original: null })} disabled={!ready || loading || busy}>＋ 新增營養素</button></div>
    </div>
    {error && <div role="alert" className="rounded-xl bg-red-50 text-red-900 p-4 mb-4">{error}<button type="button" onClick={load} className="ml-3 underline">重試</button></div>}
    {!loading && !error && !ready && <div role="status" className="rounded-xl bg-amber-50 text-amber-950 p-4 mb-4"><strong>資料庫尚未啟用</strong><p className="mt-1">前台可閱讀初始百科。請由管理員在正確的 Supabase 專案執行 migrations/nutrient_entries.sql 後重新載入，才能編輯與發布。</p><button onClick={load} className="underline min-h-[44px]" type="button">重新檢查</button></div>}
    <div className="grid sm:grid-cols-3 gap-2 mb-4">
      <input className={inputClass} value={query} onChange={e => setQuery(e.target.value)} aria-label="搜尋營養素" placeholder="搜尋營養素" />
      <select className={inputClass} value={category} onChange={e => setCategory(e.target.value)} aria-label="篩選分類"><option value="">全部分類</option>{NUTRIENT_CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}</select>
      <select className={inputClass} value={status} onChange={e => setStatus(e.target.value)} aria-label="發布狀態"><option value="all">全部狀態</option><option value="published">已發布</option><option value="draft">草稿／已下架</option></select>
    </div>
    {loading ? <p className="text-center py-10">載入中...</p> : <div className="grid gap-3">
      {filtered.map(n => <article key={n.slug} className="bg-white border rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 flex-1"><div className="flex flex-wrap gap-2 items-center"><h2 className="text-lg font-bold break-words">{n.name}</h2><span className={`text-xs font-medium px-2 py-1 rounded-full ${n.is_published ? 'text-green-800 bg-green-100' : 'text-gray-700 bg-gray-100'}`}>{n.is_published ? '已發布' : '草稿／已下架'}</span></div><p className="text-sm text-gray-600">{categoryLabel(n.category)} · {n.functions.join('、')}</p><p className="text-sm mt-1 text-gray-700">{n.summary}</p></div>
        <div className="flex flex-wrap gap-2 items-center text-sm">
          {n.is_published && <Link href={`/health-articles/nutrients/${n.slug}`} target="_blank" className="min-h-[44px] px-3 py-2.5 text-green-800">查看</Link>}
          <button type="button" disabled={!ready || busy} className="btn-secondary" onClick={() => setEditor({ value: n, original: n.slug })}>編輯</button>
          <button type="button" disabled={!ready || busy} className="btn-secondary" onClick={() => void persist({ ...n, is_published: !n.is_published }, n.slug)}>{n.is_published ? '下架' : '發布'}</button>
          <button type="button" disabled={!ready || busy} className="min-h-[44px] text-red-700 px-3" onClick={() => void remove(n)}>刪除</button>
        </div>
      </article>)}
      {filtered.length === 0 && <p className="text-center py-10 text-gray-600">沒有符合條件的項目</p>}
    </div>}
  </div>
}

function NutrientEditor({ initial, existing, entries, products, productsAvailable, busy, onSave }: { initial: Nutrient; existing: boolean; entries: Nutrient[]; products: Product[]; productsAvailable: boolean; busy: boolean; onSave: (n: Nutrient) => Promise<boolean> }) {
  const [value, setValue] = useState(initial)
  // Keep raw textarea text while typing; convert lines only on submit.
  const [lines, setLines] = useState({ aliases: initial.aliases.join('\n'), roles: initial.roles.join('\n'), mechanism: initial.mechanism.join('\n'), deficiency: initial.deficiency.join('\n'), food_sources: initial.food_sources.join('\n') })
  const [productQuery, setProductQuery] = useState('')
  const [relatedQuery, setRelatedQuery] = useState('')
  const update = <K extends keyof Nutrient>(k: K, v: Nutrient[K]) => setValue(old => ({ ...old, [k]: v }))
  const submit = (e: FormEvent, published: boolean) => { e.preventDefault(); void onSave({ ...value, is_published: published, aliases: splitLines(lines.aliases), roles: splitLines(lines.roles), mechanism: splitLines(lines.mechanism), deficiency: splitLines(lines.deficiency), food_sources: splitLines(lines.food_sources) }) }
  const textFields = ([
    ['name','營養素名稱',80], ['english_name','英文名稱',100], ['symbol','卡片簡稱',12], ['slug','網址識別碼（英文）',80],
  ] as const)
  const longFields = ([
    ['summary','一句話簡介',240], ['risk_groups','哪些人需要留意',1500], ['intake_info','每日攝取參考',1500], ['precautions','補充注意事項',1500], ['synergy','與其他營養素的關係',1500],
  ] as const)
  const lineFields = ([
    ['aliases','搜尋別名（每行一項）'], ['roles','對身體的作用（每行一項）'], ['mechanism','在身體裡的運作（每行一個步驟，以「標題：說明」呈現）'], ['deficiency','缺乏或攝取不足可能的表現（每行一項）'], ['food_sources','天然食物來源（每行一項）'],
  ] as const)
  const productChoices = products.filter(p => value.product_slugs.includes(p.slug) || (p.product_name + ' ' + p.slug).toLowerCase().includes(productQuery.toLowerCase())).slice(0, 80)
  const relatedChoices = entries.filter(n => n.slug !== value.slug && (value.related_slugs.includes(n.slug) || (n.name + n.english_name).toLowerCase().includes(relatedQuery.toLowerCase()))).slice(0, 50)
  return <form className="grid gap-4" onSubmit={e => submit(e, value.is_published)}>
    <h1 className="text-2xl font-bold text-gray-900">{existing ? '編輯營養素' : '新增營養素'}</h1>
    <section className="bg-white border rounded-2xl p-4 sm:p-5">
      <h2 className="text-lg font-bold mb-4">基本資料</h2>
      <div className="grid sm:grid-cols-2 gap-4">
        {textFields.map(([k,label,max]) => <label key={k}><span className={labelClass}>{label}</span><input required maxLength={max} readOnly={existing && k === 'slug'} className={inputClass} value={value[k]} onChange={e => update(k,e.target.value)} /></label>)}
        <label><span className={labelClass}>營養素分類</span><select className={inputClass} value={value.category} onChange={e => update('category',e.target.value)}>{NUTRIENT_CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}</select></label>
        <label><span className={labelClass}>排序（數字越小越前）</span><input className={inputClass} type="number" min={0} max={100000} value={value.sort_order} onChange={e => update('sort_order',Number(e.target.value))} /></label>
      </div>
      <p className={labelClass+' mt-4'}>身體功能（可複選）</p><div className="flex flex-wrap gap-2">{NUTRIENT_FUNCTIONS.map(fn => <label key={fn} className="inline-flex items-center gap-2 min-h-[44px] border rounded-lg px-3 py-2"><input type="checkbox" checked={value.functions.includes(fn)} onChange={() => update('functions',toggle(value.functions,fn))}/>{fn}</label>)}</div>
    </section>
    <section className="bg-white border rounded-2xl p-4 sm:p-5 grid gap-4"><h2 className="text-lg font-bold">營養知識內容</h2>
      {longFields.map(([k,label,max]) => <label key={k}><span className={labelClass}>{label}</span><textarea required maxLength={max} rows={k==='summary'?2:3} className={inputClass} value={value[k]} onChange={e => update(k,e.target.value)} /></label>)}
      {lineFields.map(([k,label]) => <label key={k}><span className={labelClass}>{label}</span><textarea required={k!=='aliases'} rows={4} className={inputClass} value={lines[k]} onChange={e => setLines(old => ({ ...old, [k]: e.target.value }))}/></label>)}
      <p className="text-sm text-amber-900 bg-amber-50 p-3 rounded-lg">缺乏表現不得寫成症狀診斷。機能成分如無公認缺乏標準，請明確說明。參考攝取量須標示來源與適用族群。</p>
    </section>
    <section className="bg-white border rounded-2xl p-4 sm:p-5"><h2 className="text-lg font-bold mb-3">科學資料來源</h2>
      <div className="grid gap-3">{value.references.map((r,i) => <div key={i} className="grid gap-2 sm:grid-cols-[1fr_2fr_auto]"><input aria-label={`來源 ${i+1} 名稱`} placeholder="來源名稱" className={inputClass} value={r.label} required onChange={e => update('references',value.references.map((x,j) => j===i?{...x,label:e.target.value}:x))}/><input aria-label={`來源 ${i+1} 網址`} placeholder="https://..." type="url" className={inputClass} value={r.url} required onChange={e => update('references',value.references.map((x,j) => j===i?{...x,url:e.target.value}:x))}/><button type="button" disabled={value.references.length===1} className="btn-secondary" onClick={() => update('references',value.references.filter((_,j) => j!==i))}>移除</button></div>)}</div>
      <button type="button" className="btn-secondary mt-3" disabled={value.references.length >= 10} onClick={() => update('references',[...value.references,{label:'',url:''}])}>＋ 新增來源</button>
    </section>
    <section className="bg-white border rounded-2xl p-4 sm:p-5"><h2 className="text-lg font-bold mb-3">關聯營養素</h2><input className={inputClass} placeholder="搜尋營養素" aria-label="搜尋關聯營養素" value={relatedQuery} onChange={e=>setRelatedQuery(e.target.value)}/>
      <div className="max-h-60 overflow-y-auto mt-3 grid grid-cols-1 sm:grid-cols-2 gap-1">{relatedChoices.map(n=><label key={n.slug} className="flex items-center gap-2 min-h-[44px]"><input type="checkbox" checked={value.related_slugs.includes(n.slug)} disabled={!value.related_slugs.includes(n.slug) && value.related_slugs.length>=12} onChange={()=>update('related_slugs',toggle(value.related_slugs,n.slug))}/>{n.name}</label>)}</div>
      <p className="text-sm text-gray-600">已選取 {value.related_slugs.length} 項。僅已發布的關聯項目在前台顯示。</p>
    </section>
    <section className="bg-white border rounded-2xl p-4 sm:p-5"><h2 className="text-lg font-bold mb-2">關聯商品成分資料（選填）</h2><p className="text-sm text-gray-600 mb-3">不自動推薦商品，不與症狀或缺乏診斷連結。僅在知識內容後方顯示已發布商品的名稱連結，新增關聯前請確認成分與內容合規。</p>
      {!productsAvailable && <p className="text-amber-900 bg-amber-50 p-2">目前無法載入商品，既有關聯仍會保留。</p>}
      <input className={inputClass} placeholder="搜尋商品名稱" aria-label="搜尋商品" value={productQuery} onChange={e=>setProductQuery(e.target.value)}/>
      <div className="max-h-60 overflow-y-auto mt-3 grid gap-1">{productChoices.map(p=><label key={p.slug} className="flex gap-2 items-center min-h-[44px]"><input type="checkbox" checked={value.product_slugs.includes(p.slug)} disabled={!value.product_slugs.includes(p.slug) && value.product_slugs.length>=20} onChange={()=>update('product_slugs',toggle(value.product_slugs,p.slug))}/>{p.product_name}</label>)}</div>
      <p className="text-sm text-gray-600">已選取 {value.product_slugs.length} 項。</p>
      {value.product_slugs.filter(slug=>!products.some(p=>p.slug===slug)).map(slug=><button key={slug} type="button" className="text-sm underline mr-3 min-h-[44px]" onClick={()=>update('product_slugs',toggle(value.product_slugs,slug))}>移除未列出的關聯：{slug}</button>)}
    </section>
    <div className="flex flex-wrap gap-3 pb-6"><button type="button" className="btn-secondary" disabled={busy} onClick={e=>submit(e,false)}>儲存為草稿／下架</button><button type="button" className="btn-primary" disabled={busy} onClick={e=>submit(e,true)}>{busy?'儲存中...':'儲存並發布'}</button></div>
  </form>
}
