import {NextRequest,NextResponse} from 'next/server'
import {requireSuperAdmin} from '@/lib/adminMiddleware'
import {supabaseAdmin as db} from '@/lib/supabase'
import {norm,safe} from '@/lib/storeSearch'
const bad=(status=400)=>NextResponse.json({error:'請檢查日期、關鍵詞或商品，稍後重試'},{status})
export async function GET(req:NextRequest){
 const auth=requireSuperAdmin(req)
 if(auth instanceof NextResponse)return auth
 const {lo,hi,src}=Object.fromEntries(req.nextUrl.searchParams)
 const diff=Date.parse(hi)-Date.parse(lo)
 if(![lo,hi].every(x=>/^\d{4}-\d\d-\d\d$/.test(x))||!(diff>=0&&diff<90*86400000)||!['typed','hot','all'].includes(src))return bad()
 const [rows,rules,catalog]=await Promise.all([db.rpc('shop_search_report',{lo,hi,src}),db.from('shop_search_terms').select('*').order('term'),db.from('products').select('id,product_name').eq('is_published',true).order('product_name')])
 if(rows.error||rules.error||catalog.error)return bad(500)
 return NextResponse.json({rows:rows.data,rules:rules.data,catalog:catalog.data},{headers:{'Cache-Control':'private,no-store'}})
}
export async function POST(req:NextRequest){
 const auth=requireSuperAdmin(req)
 if(auth instanceof NextResponse)return auth
 if(!req.headers.get('content-type')?.startsWith('application/json')||req.headers.get('sec-fetch-site')==='cross-site')return bad()
 const b=await req.json().catch(()=>null)
 const term=norm(typeof b?.term==='string'?b.term:'')
 if(!safe(term)||!['pending','done','ignored','delete'].includes(b.state)||!Array.isArray(b.products)||b.products.length>50||!b.products.every(Number.isSafeInteger))return bad()
 if(b.products.length&&b.state!=='delete'){
 const p=await db.from('products').select('id').eq('is_published',true).in('id',b.products)
 if(p.data?.length!==b.products.length)return bad()
 }
 const table=db.from('shop_search_terms')
 const r=b.state==='delete'?await table.delete().eq('term',term):await table.upsert({term,state:b.state,products:b.products})
 return r.error?bad(500):NextResponse.json({ok:true})
}