import { supabaseAdmin as db } from './supabase'
import type { NextRequest } from 'next/server'
import { randomUUID } from 'node:crypto'
import { NextResponse } from 'next/server'

const convert: (s:string)=>string = require('opencc-js').Converter({from:'cn',to:'tw'})
export const norm = (s:string)=>convert(s.normalize('NFKC').trim()).toLowerCase().replace(/\s+/g,' ')
export const safe = (q:string)=>q.length>0 && q.length<=40 && /^[a-z0-9一-鿿 +.-]+$/i.test(q) && /[a-z一-鿿]/i.test(q) && !/(\d.*){6}|地址|電話|手機|姓名|縣|市.*區|路|街|巷|弄|號|樓|身分證|聯絡|門市|line.?id|我叫|收件|訂單/i.test(q)
const fold=(s:string)=>norm(s).replace(/維他命/g,'維生素').replace(/[\s+.-]/g,'')
const synonyms=[['魚油','omega3','歐米伽3'],['輔酶q10','coq10','q10'],['護頸枕','枕頭','記憶枕','頸枕'],['睡眠','失眠','睡不好','助眠','護頸枕'],['腸胃','胃腸'],['維生素c','維c','vc'],['維生素d3','維d3','d3'],['b群','維生素b群']]
export function score(p:any,q:string,ids:number[]){
 const name=fold(p.product_name), k=fold(q)
 if(!k)return 0
 if(name.includes(k))return 5
 if(ids.includes(p.id))return 4
 const fields=[name,...(Array.isArray(p.health_tags)?p.health_tags:[]).map(String).map(fold),
 ...(p.product_category_relations||[]).map((r:any)=>fold(r.health_categories?.name||'')),
 ...(p.product_variants||[]).filter((v:any)=>v.is_active).map((v:any)=>fold(v.variant_name||''))]
 if(fields.some(x=>x.includes(k)))return 3
 const tokens=q.match(/[一-鿿]+|[a-z0-9]+/gi)||[]
 if(tokens.length>1 && tokens.every(t=>fields.some(x=>x.includes(fold(t)))))return 2
 return synonyms.some(group=>group.includes(k)&&!(k==='護頸枕'&&group[0]==='睡眠')&&group.some(a=>fields.some(x=>x.includes(a))))?1:0
}
export async function logSearch(req:NextRequest,res:NextResponse,q:string,s:string,n:number){
 if(!['visit','typed','hot'].includes(s)|| (s!=='visit'&&!safe(q)) || /bot|spider|crawler/i.test(req.headers.get('user-agent')||''))return
 const date=new Date(Date.now()+28800000).toISOString().slice(0,10)
 const old=req.cookies.get('shop_day')?.value||''
 const id=old.startsWith(date+'.')&&/^[0-9a-f-]{36}$/.test(old.slice(11))?old.slice(11):randomUUID()
 res.cookies.set('shop_day',date+'.'+id,{httpOnly:true,sameSite:'lax',secure:true,path:'/',maxAge:86400})
 try {await db.rpc('shop_search_log',{v:id,q,s,n})} catch {}
}
