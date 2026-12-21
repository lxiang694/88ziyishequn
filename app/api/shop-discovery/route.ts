import { NextRequest,NextResponse } from 'next/server'
import { logSearch,norm } from '@/lib/storeSearch'
import { supabaseAdmin as db } from '@/lib/supabase'
export async function POST(req:NextRequest){
 const day=(n:number)=>new Date(Date.now()+28800000-n*86400000).toISOString().slice(0,10)
 const [stats,products]=await Promise.all([db.rpc('shop_search_report',{lo:day(6),hi:day(0),src:'typed'}),db.from('products').select('product_name').eq('is_published',true)])
 const names=(products.data||[]).map(p=>norm(p.product_name))
 const hot=(stats.data||[]).filter((r:any)=>r.term?.length>=2&&r.term.length<=10&&r.users>=3&&r.misses===0&&names.some(x=>x.includes(r.term))).sort((a:any,b:any)=>b.hits-a.hits).slice(0,6).map((r:any)=>r.term)
 const res=NextResponse.json({hot})
 await logSearch(req,res,'','visit',0)
 return res
}