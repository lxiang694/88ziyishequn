import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { requirePermission, requireSuperAdmin } from '@/lib/adminMiddleware'
import { validateNutrient, isNutrientSlug } from '@/lib/nutrients'
import { NUTRIENT_TABLE, missingNutrientTable, nutrientToRow } from '@/lib/nutrientStore'

export const dynamic = 'force-dynamic'
type Props = { params: { slug: string } }
export async function PUT(req: NextRequest, { params }: Props) {
  const auth = requirePermission(req, 'products.all')
  if (auth instanceof NextResponse) return auth
  if (!isNutrientSlug(params.slug)) return NextResponse.json({ success: false, error: '網址識別碼不正確' }, { status: 400 })
  try {
    const body = await req.json()
    if (!body || body.slug !== params.slug) return NextResponse.json({ success: false, error: '已建立的網址識別碼不能更改' }, { status: 400 })
    const result = validateNutrient(body)
    if (!result.ok) return NextResponse.json({ success: false, error: result.error }, { status: 400 })
    const { slug, ...update } = nutrientToRow(result.data)
    const { data, error } = await supabaseAdmin.from(NUTRIENT_TABLE).update(update).eq('slug', slug).select('slug').maybeSingle()
    if (missingNutrientTable(error)) return NextResponse.json({ success: false, error: '營養素資料表尚未啟用' }, { status: 503 })
    if (error) return NextResponse.json({ success: false, error: '更新失敗' }, { status: 500 })
    if (!data) return NextResponse.json({ success: false, error: '營養素不存在' }, { status: 404 })
    return NextResponse.json({ success: true })
  } catch { return NextResponse.json({ success: false, error: '輸入格式不正確' }, { status: 400 }) }
}
export async function DELETE(req: NextRequest, { params }: Props) {
  const auth = requireSuperAdmin(req)
  if (auth instanceof NextResponse) return auth
  if (!isNutrientSlug(params.slug)) return NextResponse.json({ success: false, error: '網址識別碼不正確' }, { status: 400 })
  const { data, error } = await supabaseAdmin.from(NUTRIENT_TABLE).delete().eq('slug', params.slug).select('slug').maybeSingle()
  if (missingNutrientTable(error)) return NextResponse.json({ success: false, error: '營養素資料表尚未啟用' }, { status: 503 })
  if (error) return NextResponse.json({ success: false, error: '刪除失敗' }, { status: 500 })
  if (!data) return NextResponse.json({ success: false, error: '營養素不存在' }, { status: 404 })
  return NextResponse.json({ success: true })
}
