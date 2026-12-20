import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { requirePermission } from '@/lib/adminMiddleware'
import { validateNutrient } from '@/lib/nutrients'
import { NUTRIENT_SEEDS } from '@/lib/nutrientSeeds'
import { NUTRIENT_TABLE, missingNutrientTable, nutrientToRow, nutrientFromRow } from '@/lib/nutrientStore'

export const dynamic = 'force-dynamic'
export async function GET(req: NextRequest) {
  const auth = requirePermission(req, 'products.all')
  if (auth instanceof NextResponse) return auth
  const { data, error } = await supabaseAdmin.from(NUTRIENT_TABLE).select('slug, content, is_published, sort_order, updated_at').order('sort_order').order('slug')
  if (missingNutrientTable(error)) return NextResponse.json({ success: true, ready: false, data: NUTRIENT_SEEDS, products: [] })
  if (error) return NextResponse.json({ success: false, error: '無法載入營養素資料' }, { status: 500 })
  const products = await supabaseAdmin.from('products').select('slug, product_name').eq('is_published', true).order('product_name').limit(1000)
  return NextResponse.json({ success: true, ready: true, data: (data || []).map(nutrientFromRow).filter(Boolean), products: products.data || [], productsAvailable: !products.error })
}
export async function POST(req: NextRequest) {
  const auth = requirePermission(req, 'products.all')
  if (auth instanceof NextResponse) return auth
  try {
    const result = validateNutrient(await req.json())
    if (!result.ok) return NextResponse.json({ success: false, error: result.error }, { status: 400 })
    const { error } = await supabaseAdmin.from(NUTRIENT_TABLE).insert(nutrientToRow(result.data))
    if (missingNutrientTable(error)) return NextResponse.json({ success: false, error: '營養素資料表尚未啟用' }, { status: 503 })
    if (error?.code === '23505') return NextResponse.json({ success: false, error: '網址識別碼已存在' }, { status: 409 })
    if (error) return NextResponse.json({ success: false, error: '新增失敗' }, { status: 500 })
    return NextResponse.json({ success: true }, { status: 201 })
  } catch { return NextResponse.json({ success: false, error: '輸入格式不正確' }, { status: 400 }) }
}
