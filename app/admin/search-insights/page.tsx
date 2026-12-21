'use client'
import {useEffect,useState} from 'react'
type Row={day:string|null;term:string|null;hits:number;misses:number;users:number;visits:number;hot:number;lost:number}
type Rule={term:string;products:number[];state:string}
type Report={rows:Row[];rules:Rule[];catalog:{id:number;product_name:string}[]}
const day=(n:number)=>new Date(Date.now()+28800000-n*86400000).toISOString().slice(0,10)
const url='/api/admin/search-insights'
const btn='rounded-lg border bg-white px-3 py-2 text-sm font-semibold text-green-900'
const active='rounded-lg bg-green-800 px-3 py-2 text-sm font-semibold text-white'
const pct=(a:number,b:number)=>b?((a||0)*100/b).toFixed(1)+'%':'—'
const states:Record<string,string>={pending:'待處理',done:'已處理',ignored:'忽略'}
export default function SearchInsights(){
 const [lo,L]=useState(()=>day(6)),[hi,H]=useState(()=>day(0)),[src,S]=useState('all')
 const [data,D]=useState<Report>(),[err,E]=useState(''),[rev,R]=useState(0)
 const [mode,M]=useState('熱門關鍵詞'),[filter,F]=useState('')
 const [edit,A]=useState<Rule>(),[find,B]=useState(''),[busy,W]=useState(false)
 useEffect(()=>{
 let live=true
 D(undefined);E('')
 fetch(url+'?'+new URLSearchParams({lo,hi,src}),{cache:'no-store'}).then(async r=>{
 const j=await r.json()
 if(!r.ok)throw Error(j.error)
 if(live)D(j)
 }).catch(e=>{if(live)E(e.message||'載入失敗')})
 return ()=>{live=false}
 },[lo,hi,src,rev])
 const summary=data?.rows.find(r=>!r.day&&!r.term)
 const zero=mode==='零結果'
 const rules=data?.rules||[]
 const rank=(data?.rows||[]).filter(r=>r.term&&(!zero||r.misses)).sort((a,b)=>zero?b.misses-a.misses:b.hits-a.hits)
 const terms=(mode==='別名與處理紀錄'?rules.map(r=>r.term):rank.map(r=>r.term!)).filter(t=>t.includes(filter.trim().toLowerCase()))
 const open=(term:string)=>{B('');A(rules.find(r=>r.term===term)||{term,state:'pending',products:[]})}
 async function save(rule:Rule){
 W(true);E('')
 try{
 const res=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(rule)})
 if(!res.ok)throw Error((await res.json()).error)
 A(undefined);R(x=>x+1)
 }catch(e){E(e instanceof Error?e.message:'儲存失敗')}finally{W(false)}
 }
 return <div className="mx-auto max-w-6xl space-y-5 pb-24 text-gray-800">
 <div className="flex flex-wrap items-center justify-between gap-2"><h1 className="text-2xl font-bold">搜尋分析</h1><button className={active} onClick={()=>open('')}>＋ 新增商品別名</button></div>
 <div className="flex flex-wrap items-center gap-2">{['今日','昨日','近 7 天','近 30 天'].map((label,i)=><button className={btn} key={label} onClick={()=>{L(day([0,1,6,29][i]));H(day(i===1?1:0))}}>{label}</button>)}
 <input className={btn} aria-label="起日" type="date" value={lo} onChange={e=>L(e.target.value)}/>至<input className={btn} aria-label="迄日" type="date" value={hi} onChange={e=>H(e.target.value)}/>
 <select className={btn} value={src} aria-label="搜尋來源" onChange={e=>S(e.target.value)}><option value="all">全部來源</option><option value="typed">自行輸入</option><option value="hot">點選推薦或熱門</option></select><button className={btn} onClick={()=>R(x=>x+1)}>更新</button></div>
 {err&&!edit&&<p role="alert" className="text-red-700">{err}</p>}
 {!data&&!err&&<p>載入中…</p>}
 {summary&&<><div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{[['首頁訪客人次',summary.visits],['搜尋人次',summary.users],['使用率',pct(summary.users,summary.visits)],['搜尋次數',summary.hits],['自行輸入',summary.hits-summary.hot],['點選推薦',summary.hot],['零結果次數',summary.misses],['零結果率',pct(summary.misses,summary.hits)]].map(([k,v])=><div key={k} className="rounded-xl border bg-white p-4 text-sm">{k}<div className="mt-1 text-2xl font-bold text-green-900">{v||0}</div></div>)}</div>
 <p className="text-sm text-gray-600">台灣時間，保留近 90 天。同一瀏覽器每天計一次，跨日累加。同詞同來源 30 秒內去重。零結果請先查別名與商品分類，再評估選品。</p>
 <div className="flex flex-wrap gap-2">{['熱門關鍵詞','零結果','每日趨勢','別名與處理紀錄'].map(k=><button className={mode===k?active:btn} key={k} onClick={()=>{M(k);F('')}}>{k}</button>)}</div>
 {mode==='每日趨勢'?<div className="overflow-auto rounded-xl bg-white"><table className="w-full whitespace-nowrap text-center"><thead><tr>{['日期','訪客','搜尋人次','次數','零結果','零結果率'].map(x=><th className="p-3" key={x}>{x}</th>)}</tr></thead><tbody>{data?.rows.filter(r=>r.day).sort((a,b)=>b.day!.localeCompare(a.day!)).map(r=><tr className="border-t" key={r.day}><td><button className={btn} onClick={()=>{L(r.day!);H(r.day!);M('熱門關鍵詞')}}>{r.day}</button></td><td>{r.visits}</td><td>{r.users}</td><td>{r.hits||0}</td><td>{r.misses}</td><td>{pct(r.misses,r.hits)}</td></tr>)}</tbody></table>{!summary.visits&&<p className="p-5">這段期間尚無訪客紀錄</p>}</div>:<>
 <input className={btn} placeholder="篩選關鍵詞" value={filter} onChange={e=>F(e.target.value)}/>
 <div className="divide-y rounded-xl border bg-white">{!terms.length&&<p className="p-6">目前沒有符合的紀錄</p>}
 {terms.map((term,i)=>{const r=rank.find(x=>x.term===term),rule=rules.find(x=>x.term===term)
 return <div key={term} className="flex flex-wrap items-center justify-between gap-2 p-4"><div className="min-w-0 break-all"><b>{i+1}　{term}</b>　{rule?states[rule.state]+' · 關聯 '+rule.products.length+' 件':'待處理'}
 {r&&<p className="mt-1 text-sm">搜尋 {r.hits} 次 · {r.users} 人次 · 點選 {r.hot||0} 次 · <span className="text-orange-800">零結果 {r.misses} 次（{r.lost} 人次）</span></p>}</div><button className={btn} onClick={()=>open(term)}>關聯商品／處理</button></div>})}</div></>}</>}
 {edit&&<div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-3"><div role="dialog" aria-label="關聯商品" className="max-h-[90vh] w-full max-w-lg space-y-3 overflow-auto rounded-2xl bg-white p-5">
 <h2 className="text-xl font-bold">搜尋別名與商品關聯</h2>
 <input className={btn+' w-full'} placeholder="輸入關鍵詞" maxLength={40} value={edit.term} onChange={e=>open(e.target.value)}/>
 <select className={btn} value={edit.state} onChange={e=>A({...edit,state:e.target.value})}>{Object.entries(states).map(([v,n])=><option key={v} value={v}>{n}</option>)}</select>
 <p className="text-sm">已選 {edit.products.length} 件。顧客搜尋此詞時會一併列出。處理狀態只作後台標記。</p>
 <input className={btn+' w-full'} placeholder="篩選商品名稱" value={find} onChange={e=>B(e.target.value)}/>
 <div className="max-h-[36vh] divide-y overflow-auto">{data?.catalog.filter(p=>p.product_name.toLowerCase().includes(find.toLowerCase())).map(p=><label key={p.id} className="flex items-center gap-3 py-3"><input type="checkbox" checked={edit.products.includes(p.id)} onChange={e=>A({...edit,products:e.target.checked?[...edit.products,p.id]:edit.products.filter(x=>x!==p.id)})}/>{p.product_name}</label>)}</div>
 {err&&<p role="alert">{err}</p>}
 <div className="flex gap-2"><button className={active} disabled={busy||!edit.term.trim()} onClick={()=>save(edit)}>儲存</button><button className={btn} disabled={busy} onClick={()=>A(undefined)}>取消</button>{rules.some(x=>x.term===edit.term)&&<button className={btn} disabled={busy} onClick={()=>{if(confirm('移除此別名與處理標記？搜尋統計將保留。'))save({...edit,state:'delete'})}}>移除設定</button>}</div>
 </div></div>}
 </div>
}